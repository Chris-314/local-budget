
import { parseCsvWithIssues, parseOfxWithIssues, type ImportIssue } from "../usecases/parse-transaction";
import { applyLabelRule } from "../usecases/apply-label-rules";
import type { LabelRule } from "../label-rules";
import type { Transaction } from "../models/transaction";
import { decodeTransactionLabel } from "../models/transaction-encoding";

export interface ImportResult {
  transactions: Transaction[];
  issues: ImportIssue[];
}

function parseBankStatement(content: string, filename: string, rules: LabelRule[]): ImportResult {
  const isOfx = filename.toLowerCase().endsWith(".ofx") || /<OFX[\s>]/i.test(content);
  const parsed = isOfx ? parseOfxWithIssues(content) : parseCsvWithIssues(content);
  return {
    issues: parsed.issues,
    transactions: parsed.transactions.map(transaction => {
      const normalized = { ...transaction, bankLabel: decodeTransactionLabel(transaction.bankLabel) };
      return applyLabelRule(normalized, rules);
    }),
  };
}

export async function importTransactions(file: File, rules: LabelRule[]): Promise<ImportResult> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const content = decodeBankStatement(bytes);
  return parseBankStatement(content, file.name, rules);
}

function decodeBankStatement(bytes: Uint8Array): string {
  const utf8 = new TextDecoder("utf-8", { fatal: true });
  try {
    return utf8.decode(bytes);
  } catch {
    return new TextDecoder("windows-1252").decode(bytes);
  }
}

function createImportLogContent(issues: ImportIssue[]): string {
  return [
    `Import issues: ${issues.length}`,
    ...issues.map(issue => `Line ${issue.line}: ${issue.reason}\n${issue.source}`),
  ].join("\n\n");
}

export function downloadImportIssues(issues: ImportIssue[]): void {
  const blob = new Blob([createImportLogContent(issues)], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "import-issues.txt";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}