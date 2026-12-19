import { describe, expect, it } from "vitest";
import type { Transaction } from "../../models/transaction";
import { sumTransactions, transactionCredits, transactionDebits, transactionNet } from "../sum-transaction";

const transactions: Transaction[] = [
  { id: "credit-usual", date: 0, dateCreated: 0, bankLabel: "Refund", amount: 15, category: "other", tag: null, kind: "usual" },
  { id: "debit-income", date: 0, dateCreated: 0, bankLabel: "Correction", amount: -5, category: "other", tag: null, kind: "income" },
  { id: "debit-usual", date: 0, dateCreated: 0, bankLabel: "Groceries", amount: -20, category: "food", tag: null, kind: "usual" },
];

describe("transaction amount aggregation", () => {
  it("calculates credits, debit magnitudes, and net using amount signs rather than kind", () => {
    expect(transactionCredits(transactions)).toBe(15);
    expect(transactionDebits(transactions)).toBe(25);
    expect(transactionNet(transactions)).toBe(-10);
    expect(sumTransactions(transactions, "usual")).toBe(-5);
  });
});
