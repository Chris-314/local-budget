import type { CategorySetting, KindSetting } from "../models/settings";
import type { Transaction } from "../models/transaction";

export interface OperationQueries {
  label: string;
  category: string;
  kind: string;
}

export function normalizeSearch(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase().trim();
}

export function operationMatches(transaction: Transaction, queries: OperationQueries, categories: readonly CategorySetting[], kinds: readonly KindSetting[]): boolean {
  const category = categories.find(item => item.value === transaction.category);
  const kind = kinds.find(item => item.value === transaction.kind);
  const labelText = normalizeSearch(`${transaction.bankLabel} ${transaction.tag ?? ""}`);
  const categoryText = normalizeSearch(`${transaction.category ?? ""} ${category?.label ?? ""}`);
  const kindText = normalizeSearch(`${transaction.kind} ${kind?.label ?? ""}`);
  return (!queries.label || labelText.includes(normalizeSearch(queries.label)))
    && (!queries.category || categoryText.includes(normalizeSearch(queries.category)))
    && (!queries.kind || kindText.includes(normalizeSearch(queries.kind)));
}
