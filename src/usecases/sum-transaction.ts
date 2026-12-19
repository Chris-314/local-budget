import type { Kind, Transaction } from "../models/transaction";
import { getTransactionDirection } from "./get-transaction-direction";

export function sumTransactions(transactions: Transaction[], kind: Kind) {
  return transactions
    .filter((transaction) => transaction.kind === kind)
    .reduce((total, transaction) => total + transaction.amount, 0);
}

export function transactionCredits(transactions: Transaction[]): number {
  return transactions.reduce((total, transaction) =>
    total + (getTransactionDirection(transaction) === "credit" ? transaction.amount : 0), 0);
}

export function transactionDebits(transactions: Transaction[]): number {
  return transactions.reduce((total, transaction) =>
    total + (getTransactionDirection(transaction) === "debit" ? Math.abs(transaction.amount) : 0), 0);
}

export function transactionNet(transactions: Transaction[]): number {
  return transactionCredits(transactions) - transactionDebits(transactions);
}