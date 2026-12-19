import type { Transaction } from "../models/transaction";
import { labelRules, type LabelRule } from "../label-rules";
import { matchesLabelRule } from "./match-label-rule";

export function applyLabelRule(t: Transaction, rules: LabelRule[] = labelRules): Transaction {
  for (const rule of rules) {
    try {
      if (!matchesLabelRule(t.bankLabel, rule)) continue;
      return {
        ...t,
        tag: rule.tag,
        category: rule.category,
        kind: rule.kind
      };
    } catch {
      continue;
    }
  }
  return t;
}
