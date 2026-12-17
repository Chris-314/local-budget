import type { Transaction } from "../main";
import { labelRules } from "../label-rules";

export function applyLabelRule(t: Transaction): Transaction {
  const text = `${t.label} ${t.category}`
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ");

  for (const rule of labelRules) {
    if (new RegExp(rule.pattern, rule.flags || "i").test(text)) {
      return {
        ...t,
        tag: rule.label,
        category: rule.category || t.category
      };
    }
  }
  return t;
}
