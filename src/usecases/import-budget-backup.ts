import type { LabelRule } from "../label-rules";
import { DEFAULT_CATEGORY_SETTINGS, DEFAULT_KIND_SETTINGS, UNCATEGORIZED, uniqueSettingLabels, type CategorySetting, type KindSetting } from "../models/settings";
import type { Transaction } from "../models/transaction";
import type { BudgetBackup } from "../store/transactions/slice";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isSetting(value: unknown): value is KindSetting | CategorySetting {
  return isRecord(value)
    && typeof value.value === "string"
    && typeof value.label === "string"
    && typeof value.color === "string";
}

function isTransaction(value: unknown): value is Transaction {
  return isRecord(value)
    && typeof value.id === "string"
    && typeof value.date === "number"
    && typeof value.dateCreated === "number"
    && typeof value.bankLabel === "string"
    && typeof value.amount === "number"
    && (typeof value.category === "string" || value.category === null)
    && (typeof value.tag === "string" || value.tag === null)
    && typeof value.kind === "string";
}

function isRule(value: unknown): value is LabelRule {
  return isRecord(value)
    && (value.id === undefined || typeof value.id === "string")
    && typeof value.pattern === "string"
    && (value.flags === undefined || typeof value.flags === "string")
    && typeof value.tag === "string"
    && typeof value.category === "string"
    && typeof value.kind === "string";
}

export function parseBudgetBackup(json: string): BudgetBackup {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    throw new Error("Le fichier JSON est invalide.");
  }

  if (!isRecord(parsed)
    || !Array.isArray(parsed.transactions)
    || !Array.isArray(parsed.rules)
    || !Array.isArray(parsed.kinds)
    || !Array.isArray(parsed.categories)
    || !parsed.transactions.every(isTransaction)
    || !parsed.rules.every(isRule)
    || !parsed.kinds.every(isSetting)
    || !parsed.categories.every(isSetting)) {
    throw new Error("Le fichier JSON ne contient pas une sauvegarde de budget valide.");
  }

  const kinds = parsed.kinds as KindSetting[];
  const categories = parsed.categories as CategorySetting[];
  const language = parsed.language === "en" ? "en" : "fr";
  const reservedKind = { ...DEFAULT_KIND_SETTINGS[0], label: language === "en" ? "Uncategorized" : DEFAULT_KIND_SETTINGS[0].label };
  const reservedCategory = { ...DEFAULT_CATEGORY_SETTINGS[0], label: language === "en" ? "Uncategorized" : DEFAULT_CATEGORY_SETTINGS[0].label };
  const normalizedKinds = kinds.map(kind => kind.value === UNCATEGORIZED ? reservedKind : kind);
  const normalizedCategories = categories.map(category => category.value === UNCATEGORIZED ? reservedCategory : category);
  const hasUniqueValues = (settings: Array<KindSetting | CategorySetting>) =>
    new Set(settings.map(setting => setting.value)).size === settings.length;
  if (!normalizedKinds.some(kind => kind.value === UNCATEGORIZED)
    || !normalizedCategories.some(category => category.value === UNCATEGORIZED)
    || !hasUniqueValues(normalizedKinds)
    || !hasUniqueValues(normalizedCategories)
    || !uniqueSettingLabels(normalizedKinds)
    || !uniqueSettingLabels(normalizedCategories)) {
    throw new Error("La sauvegarde doit contenir des listes de natures et catégories valides et uniques.");
  }
  if (!(parsed.rules as LabelRule[]).every(rule =>
    normalizedCategories.some(category => category.value === rule.category)
    && normalizedKinds.some(kind => kind.value === rule.kind))) {
    throw new Error("Les règles de la sauvegarde doivent référencer des natures et catégories existantes.");
  }

  const result: BudgetBackup = {
    transactions: parsed.transactions,
    rules: parsed.rules as LabelRule[],
    kinds: normalizedKinds,
    categories: normalizedCategories,
  };
  if (parsed.language === "fr" || parsed.language === "en") result.language = parsed.language;
  return result;
}
