import { describe, expect, it } from "vitest";
import type { LabelRule } from "../../label-rules";
import type { Transaction } from "../../models/transaction";
import { findTransactionsMatchingRule, matchesLabelRule } from "../match-label-rule";

const earlier: LabelRule = { pattern: "supermarket", tag: "General store", category: "Food", kind: "usual" };
const later: LabelRule = { pattern: "marche|market", tag: "Market", category: "Food", kind: "usual" };
const transactions: Transaction[] = [
  { id: "1", date: 1, dateCreated: 1, bankLabel: "SUPERMARKET", amount: -2, category: null, tag: null, kind: "usual" },
  { id: "2", date: 1, dateCreated: 1, bankLabel: "Marché du coin", amount: -3, category: null, tag: null, kind: "usual" },
  { id: "3", date: 1, dateCreated: 1, bankLabel: "MARKET", amount: -4, category: null, tag: null, kind: "usual" },
];

describe("label rule matching", () => {
  it("normalizes accents and safely resets stateful regular expression flags", () => {
    expect(matchesLabelRule("Marché", { pattern: "marche", flags: "gi", tag: "", category: "", kind: "usual" })).toBe(true);
    expect(matchesLabelRule("Marché", { pattern: "marche", flags: "gi", tag: "", category: "", kind: "usual" })).toBe(true);
  });

  it("only returns transactions for which the selected rule is the first match", () => {
    expect(findTransactionsMatchingRule(transactions, [earlier, later], 1).map(transaction => transaction.id)).toEqual(["2", "3"]);
  });

  it("returns no matches for invalid regex or missing rule", () => {
    expect(findTransactionsMatchingRule(transactions, [{ ...later, pattern: "[" }], 0)).toEqual([]);
    expect(findTransactionsMatchingRule(transactions, [later], 5)).toEqual([]);
  });

  it("ignores invalid preceding expressions when previewing valid rules", () => {
    const result = findTransactionsMatchingRule(transactions, [
      { ...earlier, pattern: "[" },
      later,
    ], 1);

    expect(result.map(transaction => transaction.id)).toEqual(["1", "2", "3"]);
  });
});
