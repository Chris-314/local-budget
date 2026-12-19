import type { Category, Transaction } from "../../models/transaction";
import { labelRules, type LabelRule } from "../../label-rules";
import { loadFromStorage } from "../../utils/local-storage";
import { DEFAULT_CATEGORY_SETTINGS, DEFAULT_KIND_SETTINGS, normalizeSettings, type CategorySetting, type KindSetting } from "../../models/settings";

interface SelectedDate {
  month: number;
  year: number;
}

export interface TransactionsState {
  items: Transaction[];
  selectedDate: SelectedDate;
  selectedCategory: Category | null;
  kinds: KindSetting[];
  categories: CategorySetting[];
  labelRules: LabelRule[];
  dashboardOrder?: {
    kinds: string[];
    categories: string[];
  };
}

const savedState = typeof localStorage === "undefined"
  ? null
  : loadFromStorage<Partial<TransactionsState>>("budget-state-v1");
const configuredKinds = normalizeSettings(savedState?.kinds, DEFAULT_KIND_SETTINGS) as KindSetting[];
const configuredCategories = normalizeSettings(savedState?.categories, DEFAULT_CATEGORY_SETTINGS) as CategorySetting[];
const stateRules = (Array.isArray(savedState?.labelRules) ? savedState.labelRules : labelRules)
  .map((rule, index) => ({ ...rule, id: rule.id ?? `rule-${index}` }));
const savedTransactions = Array.isArray(savedState?.items) ? savedState.items : [];

export const initialTransactionsState: TransactionsState = {
  items: savedTransactions,
  selectedDate: savedState?.selectedDate ?? { month: new Date().getMonth(), year: new Date().getFullYear() },
  selectedCategory: savedState?.selectedCategory ?? null,
  kinds: configuredKinds,
  categories: configuredCategories,
  labelRules: stateRules,
  dashboardOrder: savedState?.dashboardOrder,
};

