import { describe, expect, it } from "vitest";
import { initialTransactionsState } from "../state";

describe("initial transactions state", () => {
  it("starts without demo transactions and normalizes fallback categories", () => {
    expect(initialTransactionsState.items).toEqual([]);
    expect(initialTransactionsState.categories.filter(category => category.value === "uncategorized")).toHaveLength(1);
    expect(initialTransactionsState.categories.some(category => category.value === "À classer")).toBe(false);
  });

});
