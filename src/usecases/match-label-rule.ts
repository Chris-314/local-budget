import type { LabelRule } from "../label-rules";
import type { Transaction } from "../models/transaction";

export function matchesLabelRule(bankLabel: string, rule: LabelRule): boolean {
  const normalized = bankLabel.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ");
  const regex = new RegExp(rule.pattern, rule.flags || "i");
  regex.lastIndex = 0;
  return regex.test(normalized);
}

export function findTransactionsMatchingRule(
  transactions: Transaction[],
  rules: LabelRule[],
  ruleIndex: number,
): Transaction[] {
  const rule = rules[ruleIndex];
  if (!rule) return [];
  let regex: RegExp;
  try {
    regex = new RegExp(rule.pattern, rule.flags || "i");
  } catch {
    return [];
  }
  const previousMatchers: Array<(bankLabel: string) => boolean> = [];
  for (const previous of rules.slice(0, ruleIndex)) {
    try {
      const previousRegex = new RegExp(previous.pattern, previous.flags || "i");
      previousMatchers.push(bankLabel => {
        const text = normalizeBankLabel(bankLabel);
        previousRegex.lastIndex = 0;
        return previousRegex.test(text);
      });
    } catch {
      continue;
    }
  }
  return transactions.filter(transaction => {
    const text = normalizeBankLabel(transaction.bankLabel);
    regex.lastIndex = 0;
    return regex.test(text) && !previousMatchers.some(matches => matches(transaction.bankLabel));
  });
}

function normalizeBankLabel(bankLabel: string): string {
  return bankLabel.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ");
}
