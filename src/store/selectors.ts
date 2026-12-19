import { createSelector } from "@reduxjs/toolkit";
import type { RootState } from "./index";
import { UNCATEGORIZED } from "../models/settings";
import type { Transaction } from "../models/transaction";

export const selectTransactions = (state: RootState) => state.transactions.items;
export const selectKinds = (state: RootState) => state.transactions.kinds;
export const selectConfiguredCategories = (state: RootState) => state.transactions.categories;
function applyOrder<T extends { value: string }>(items: T[], order: string[] | undefined): T[] {
  if (!order?.length) return items;
  const byValue = new Map(items.map(item => [item.value, item]));
  const ordered = order.flatMap(value => {
    const item = byValue.get(value);
    return item ? [item] : [];
  });
  const seen = new Set(ordered.map(item => item.value));
  return [...ordered, ...items.filter(item => !seen.has(item.value))];
}
export const selectDashboardKinds = createSelector(
  [selectKinds, (state: RootState) => state.transactions.dashboardOrder?.kinds],
  (kinds, order) => applyOrder(kinds, order),
);
export const selectDashboardCategories = createSelector(
  [selectConfiguredCategories, (state: RootState) => state.transactions.dashboardOrder?.categories],
  (categories, order) => applyOrder(categories, order),
);
export const selectLabelRules = (state: RootState) => state.transactions.labelRules;
export const selectSortedTransactions = createSelector(
  [selectTransactions],
  (transactions) => [...transactions].sort((a, b) => b.date - a.date)
);

export function normalizeTransaction(transaction: Transaction, kinds: { value: string }[], categories: { value: string }[]): Transaction {
  return {
    ...transaction,
    kind: kinds.some(kind => kind.value === transaction.kind) ? transaction.kind : UNCATEGORIZED,
    category: categories.some(category => category.value === transaction.category) ? transaction.category ?? UNCATEGORIZED : UNCATEGORIZED,
  };
}

export const selectSelectedDate = (state: RootState) => state.transactions.selectedDate ?? { month: new Date().getMonth(), year: new Date().getFullYear() };

export const selectMonthTransactions = createSelector(
  [selectSortedTransactions, selectSelectedDate, selectKinds, selectConfiguredCategories],
  (transactions, selectedDate, kinds, categories) => transactions.filter(t => {
    const date = new Date(t.date);
    return date.getMonth() === selectedDate.month && date.getFullYear() === selectedDate.year;
  }).map(transaction => normalizeTransaction(transaction, kinds, categories))
);

export const selectCategories = createSelector(
  [selectConfiguredCategories],
  configured => configured.map(category => category.value)
);

export const selectExportData = createSelector(
  [selectTransactions, selectLabelRules, selectKinds, selectConfiguredCategories],
  (transactions, rules, kinds, categories) => ({ transactions, rules, kinds, categories })
);

export const selectTags = createSelector(
  [selectTransactions],
  (transactions) => [...new Set(transactions.map(t => t.tag))].filter((v): v is string => !!v)
);
export const selectSubchartCategory = (state: RootState) => state.transactions.selectedCategory;

export const selectResolvedTransactions = createSelector(
  [selectTransactions, selectKinds, selectConfiguredCategories],
  (transactions, kinds, categories) => transactions.map(transaction => normalizeTransaction(transaction, kinds, categories))
);