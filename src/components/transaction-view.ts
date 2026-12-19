import type { KindSetting, CategorySetting } from "../models/settings";
import type { Transaction } from "../models/transaction";
import { currency } from "../usecases/currency";
import { getTransactionDirection, type TransactionDirection } from "../usecases/get-transaction-direction";

export interface TransactionView {
  direction: TransactionDirection;
  sign: "+" | "−";
  amount: string;
  categoryLabel: string;
  tag: string | null;
}

export function getTransactionView(
  transaction: Transaction,
  categories: readonly CategorySetting[] = [],
): TransactionView {
  const direction = getTransactionDirection(transaction);
  return {
    direction,
    sign: direction === "credit" ? "+" : "−",
    amount: currency(Math.abs(transaction.amount)),
    categoryLabel: categories.find(category => category.value === transaction.category)?.label ?? transaction.category ?? "uncategorized",
    tag: transaction.tag?.trim() || null,
  };
}

export function getKindColor(transaction: Transaction, kinds: readonly KindSetting[] | ReadonlyMap<string, string>): string | undefined {
  if ("get" in kinds) return kinds.get(transaction.kind);
  return kinds.find(kind => kind.value === transaction.kind)?.color;
}
