import type { Category, Kind } from "./transaction";

export interface NamedSetting {
  value: string;
  label: string;
  color: string;
}

export function uniqueSettingLabels<T extends NamedSetting>(settings: T[]): boolean {
  const labels = settings.map(setting => setting.label.trim().toLocaleLowerCase());
  return labels.every((label, index) => label.length > 0 && labels.indexOf(label) === index);
}

export interface KindSetting extends NamedSetting {
  value: Kind;
}

export interface CategorySetting extends NamedSetting {
  value: Category;
}

export const UNCATEGORIZED = "uncategorized";
export const UNCATEGORIZED_CATEGORY: Category = UNCATEGORIZED;

export const DEFAULT_KIND_SETTINGS: KindSetting[] = [
  { value: UNCATEGORIZED, label: "Non catégorisées", color: "#9ba4b5" },
];

export const DEFAULT_CATEGORY_SETTINGS: CategorySetting[] = [
  { value: UNCATEGORIZED, label: "À classer", color: "#9ba4b5" },
];

export function createKindSetting(label = "", color = "#3867f5"): KindSetting {
  return { value: `kind-${crypto.randomUUID()}`, label, color };
}

export function createCategorySetting(label = "", color = "#3867f5"): CategorySetting {
  return { value: `category-${crypto.randomUUID()}`, label, color };
}

export function createInitialSettings(): { kinds: KindSetting[]; categories: CategorySetting[] } {
  return {
    kinds: DEFAULT_KIND_SETTINGS.map(setting => ({ ...setting })),
    categories: DEFAULT_CATEGORY_SETTINGS.map(setting => ({ ...setting })),
  };
}

export function normalizeSettings<T extends NamedSetting>(values: unknown, defaults: T[]): T[] {
  if (!Array.isArray(values)) return defaults.map(setting => ({ ...setting }));
  return values.flatMap(entry => {
    if (!entry || typeof entry !== "object") return [];
    const item = entry as Record<string, unknown>;
    if (typeof item.value !== "string" || typeof item.label !== "string" || typeof item.color !== "string") return [];
    return [{ value: item.value, label: item.label, color: item.color } as T];
  });
}

export function settingValueOrUncategorized(value: string | null | undefined, settings: NamedSetting[]): string {
  return value && settings.some(setting => setting.value === value) ? value : UNCATEGORIZED;
}
