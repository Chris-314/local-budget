// parsers.ts
import type { Transaction } from "../models/transaction";
import { parseAmount } from "./parse-amount";

export interface ImportIssue {
  line: number;
  reason: string;
  source: string;
}

export interface StatementParseResult {
  transactions: Transaction[];
  issues: ImportIssue[];
}

// ---------- CSV ----------

function splitCsvLine(line: string, delimiter = ";"): string[] {
  const fields: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') { current += '"'; i++; }
      else inQuotes = !inQuotes;
    } else if (ch === delimiter && !inQuotes) {
      fields.push(current); current = "";
    } else current += ch;
  }
  fields.push(current);
  return fields;
}

function parseFrenchDate(raw: string): number {
  const [d, m, y] = raw.trim().split("/").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getTime();
}

function normalizeCsvHeader(header: string): string {
  return header.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z]/g, "");
}

function findCsvColumn(headers: string[], aliases: string[]): number {
  return headers.findIndex(header => aliases.includes(normalizeCsvHeader(header)));
}

export function parseCsvWithIssues(content: string): StatementParseResult {
  const transactions: Transaction[] = [];
  const issues: ImportIssue[] = [];
  const lines = content.replace(/\r\n/g, "\n").split("\n");

  // Re-join physical lines broken by quoted multi-line fields
  const logicalLines: string[] = [];
  let buffer = "";
  for (const line of lines) {
    buffer += (buffer ? "\n" : "") + line;
    const quotes = (buffer.match(/"/g) ?? []).length;
    if (quotes % 2 === 0) { logicalLines.push(buffer); buffer = ""; }
  }
  if (buffer) logicalLines.push(buffer);

  const firstFields = logicalLines[0] ? splitCsvLine(logicalLines[0], ";") : [];
  const dateHeader = findCsvColumn(firstFields, ["date", "dateoperation", "datecomptable", "datevaleur"]);
  const labelHeader = findCsvColumn(firstFields, ["libelle", "label", "description", "memo"]);
  const amountHeader = findCsvColumn(firstFields, ["montant", "amount", "trnamt"]);
  const debitHeader = findCsvColumn(firstFields, ["debit", "withdrawal"]);
  const creditHeader = findCsvColumn(firstFields, ["credit", "deposit"]);
  const hasHeader = dateHeader >= 0 && labelHeader >= 0 && (amountHeader >= 0 || debitHeader >= 0 || creditHeader >= 0);
  const columns = hasHeader
    ? { date: dateHeader, label: labelHeader, amount: amountHeader, debit: debitHeader, credit: creditHeader }
    : { date: 0, label: 1, amount: -1, debit: 2, credit: 3 };

  let physicalLine = 0;
  for (const [lineIndex, logicalLine] of logicalLines.entries()) {
    const lineNumber = physicalLine + 1;
    physicalLine += logicalLine.split("\n").length;
    const line = logicalLine.trim();
    if (!line || line.startsWith("None:")) continue;
    if (hasHeader && lineIndex === 0) continue;

    const fields = splitCsvLine(line);
    const rawDate = fields[columns.date]?.trim() ?? "";
    if (!/^\d{2}\/\d{2}\/\d{4}$/.test(rawDate)) {
      const isHeader = fields.some(field => ["date", "dateoperation", "datecomptable", "datevaleur", "libelle", "label", "description", "montant", "debit", "credit", "amount"].includes(normalizeCsvHeader(field)));
      if (!isHeader) issues.push({ line: lineNumber, reason: "Date manquante ou invalide.", source: line });
      continue;
    }

    const parsedDate = parseFrenchDate(rawDate);
    const [day, month, year] = rawDate.split("/").map(Number);
    const parsed = new Date(parsedDate);
    if (parsed.getUTCDate() !== day || parsed.getUTCMonth() !== month - 1 || parsed.getUTCFullYear() !== year) {
      issues.push({ line: lineNumber, reason: "Date invalide.", source: line });
      continue;
    }

    let amount: number | null;
    if (columns.amount >= 0) {
      amount = parseAmount(fields[columns.amount] ?? "");
    } else {
      const debitRaw = fields[columns.debit] ?? "";
      const creditRaw = fields[columns.credit] ?? "";
      const debit = debitRaw.trim() ? parseAmount(debitRaw) : 0;
      const credit = creditRaw.trim() ? parseAmount(creditRaw) : 0;
      if (debit === null || credit === null || (debit !== 0 && credit !== 0)) {
        issues.push({ line: lineNumber, reason: "Montant invalide ou colonnes débit/crédit contradictoires.", source: line });
        continue;
      }
      amount = credit !== 0 ? Math.abs(credit) : -Math.abs(debit);
    }
    if (amount === null) {
      issues.push({ line: lineNumber, reason: "Montant invalide.", source: line });
      continue;
    }
    if (amount === 0) {
      issues.push({ line: lineNumber, reason: "Montant nul ou absent.", source: line });
      continue;
    }

    const bankLabel = (fields[columns.label] ?? "").replace(/\s+/g, " ").trim();

    transactions.push({
      id: `csv-${rawDate.split("/").reverse().join("")}-${bankLabel.slice(0, 40).replace(/\W/g, "")}-${Math.abs(amount)}`,
      date: parsedDate,
      dateCreated: new Date().getTime(),
      bankLabel,
      amount: amount,
      category: null,
      tag: null,
      kind: "uncategorized",
      manualCategory: false,
    });
  }

  return { transactions, issues };
}

export function parseCsv(content: string): Transaction[] {
  return parseCsvWithIssues(content).transactions;
}

// ---------- OFX ----------

function parseOfxDate(raw: string): number | null {
  const m = raw.match(/^(\d{4})(\d{2})(\d{2})/);
  if (!m) return null;
  const timestamp = Date.UTC(+m[1], +m[2] - 1, +m[3]);
  return Number.isFinite(timestamp) ? timestamp : null;
}

export function parseOfxWithIssues(content: string): StatementParseResult {
  const transactions: Transaction[] = [];
  const issues: ImportIssue[] = [];
  const blocks = content.match(/<STMTTRN>([\s\S]*?)<\/STMTTRN>/g) ?? [];

  for (const [index, block] of blocks.entries()) {
    const get = (tag: string): string =>
      block.match(new RegExp(`<${tag}>([^<\\n]*)`))?.[1]?.trim() ?? "";

    const dtPosted = get("DTPOSTED");
    const date = parseOfxDate(dtPosted);
    const trnAmt = parseAmount(get("TRNAMT"));
    if (date === null || trnAmt === null || trnAmt === 0) {
      issues.push({ line: index + 1, reason: date === null ? "Date OFX invalide ou absente." : "Montant OFX invalide ou nul.", source: block });
      continue;
    }

    const bankLabel = (get("MEMO") || get("NAME")).replace(/\s{2,}/g, " ").trim();
    if (!bankLabel) {
      issues.push({ line: index + 1, reason: "Libellé OFX absent.", source: block });
      continue;
    }

    transactions.push({
      id: get("FITID") || `ofx-${date}-${index}-${trnAmt}`,
      date,
      dateCreated: new Date().getTime(),
      bankLabel,
      amount: trnAmt,
      category: null,
      tag: null,
      kind: "uncategorized",
      manualCategory: false,
    });
  }
  if (!blocks.length) issues.push({ line: 1, reason: "Aucune transaction OFX trouvée.", source: content.slice(0, 500) });
  return { transactions, issues };
}

export function parseOfx(content: string): Transaction[] {
  return parseOfxWithIssues(content).transactions;
}