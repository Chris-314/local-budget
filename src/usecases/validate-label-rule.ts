import type { LabelRule } from "../label-rules";
import type { CategorySetting, KindSetting } from "../models/settings";

export function validateLabelRule(rule: LabelRule, categories: readonly CategorySetting[], kinds: readonly KindSetting[]): string | null {
  if (!rule.pattern.trim() || !rule.tag.trim() || !rule.category.trim() || !rule.kind.trim()) {
    return "Chaque règle doit inclure motif, label, catégorie et nature.";
  }
  try {
    new RegExp(rule.pattern, rule.flags || "i");
  } catch {
    return "Le motif de la règle est une expression régulière invalide.";
  }
  if (!categories.some(category => category.value === rule.category) || !kinds.some(kind => kind.value === rule.kind)) {
    return "Chaque règle doit utiliser une nature et une catégorie présentes dans les listes.";
  }
  return null;
}

export function validateLabelRules(rules: readonly LabelRule[], categories: readonly CategorySetting[], kinds: readonly KindSetting[]): string | null {
  for (const rule of rules) {
    const error = validateLabelRule(rule, categories, kinds);
    if (error) return error;
  }
  return null;
}
