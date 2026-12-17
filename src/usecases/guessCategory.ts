import type { Kind } from "../store/types";
import { labelRules } from "../label-rules";

export function guessCategory(label: string): { category: string; kind: Kind; tag: string } {
  // Normalize the label: remove accents, lowercase, collapse whitespace
  const normalized = label
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("fr")
    .replace(/\s+/g, " ")
    .trim();

  for (const rule of labelRules) {
    try {
      const regex = new RegExp(rule.pattern, rule.flags || "i");
      if (regex.test(normalized) || regex.test(label)) {
        return {
          category: rule.category || "À classer",
          kind: (rule.kind as Kind) || "expense",
          tag: rule.label
        };
      }
    } catch {
      // Invalid regex pattern, skip this rule
      continue;
    }
  }
  return { category: "À classer", kind: "expense", tag: "" };
}
