import type { Transaction } from "../models/transaction";

export type TransactionDirection = "credit" | "debit";

export function getTransactionDirection(transaction: Pick<Transaction, "amount">): TransactionDirection {
  return transaction.amount >= 0 ? "credit" : "debit";
}
