import { describe, expect, it } from "vitest";
import reducer, { resetBudget } from "../slice";
import { initialTransactionsState } from "../state";

describe("resetBudget", () => {
  it("clears data while retaining reserved uncategorized settings", () => {
    const state = reducer({
      ...initialTransactionsState,
      items: [{ id: "transaction", date: 0, dateCreated: 0, bankLabel: "Test", amount: -1, category: "custom", tag: null, kind: "custom" }],
      kinds: [{ value: "custom", label: "Custom", color: "#fff" }],
      categories: [{ value: "custom", label: "Custom", color: "#fff" }],
      labelRules: [{ pattern: "test", tag: "Test", category: "custom", kind: "custom" }],
    }, resetBudget());

    expect(state.items).toEqual([]);
    expect(state.kinds.map(kind => kind.value)).toEqual(["uncategorized"]);
    expect(state.categories.map(category => category.value)).toEqual(["uncategorized"]);
    expect(state.labelRules).toEqual([]);
  });
});
