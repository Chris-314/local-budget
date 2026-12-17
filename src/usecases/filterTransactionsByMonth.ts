import type { Transaction } from "../main";

export function filterTransactionsByMonth(transactions: Transaction[], month: string): Transaction[] {
  return transactions.filter(t => t.date.slice(0, 7) === month);
}
