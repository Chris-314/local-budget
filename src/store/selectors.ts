import { createSelector } from "@reduxjs/toolkit";
import type { RootState } from "./index";

export const selectTransactions = (state: RootState) => state.transactions.items;
export const selectMonth = (state: RootState) => state.transactions.selectedMonth;
export const selectNotice = (state: RootState) => state.transactions.notice;
export const selectCsvLog = (state: RootState) => state.transactions.csvLog;
export const selectSelectedCategory = (state: RootState) => state.transactions.selectedCategory;

export const selectMonthTransactions = createSelector(
  [selectTransactions, selectMonth],
  (transactions, month) => transactions.filter(t => t.date.slice(0, 7) === month)
);

export const selectCategories = () => [
  "Finances", "Logement & charges", "Alimentation", "Transport",
  "Santé & animaux", "Achats & loisirs", "Exceptionnel", "À classer"
];
