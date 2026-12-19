import { describe, expect, it } from "vitest";
import { getTransactionView } from "./transaction-view";

describe("getTransactionView", () => {
  it("keeps the existing signed display convention for credits and debits", () => {
    const base = { id: "1", date: 0, dateCreated: 0, bankLabel: "Test", category: "food", tag: "", kind: "usual" };

    expect(getTransactionView({ ...base, amount: 12.5 })).toMatchObject({ direction: "credit", sign: "+", amount: "12,50 €", tag: null });
    expect(getTransactionView({ ...base, amount: -12.5 }, [{ value: "food", label: "Alimentation", color: "#fff" }])).toMatchObject({ direction: "debit", sign: "−", categoryLabel: "Alimentation" });
  });
});
