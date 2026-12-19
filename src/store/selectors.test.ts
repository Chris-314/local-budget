import { describe, expect, it } from "vitest";
import { normalizeTransaction } from "./selectors";

describe("normalizeTransaction", () => {
  it("falls back to uncategorized values when settings no longer contain them", () => {
    const transaction = {
      id: "1", date: 0, dateCreated: 0, bankLabel: "Test", amount: -1,
      category: "removed-category", tag: null, kind: "removed-kind",
    };

    expect(normalizeTransaction(transaction, [{ value: "usual" }], [{ value: "food" }])).toMatchObject({
      category: "uncategorized",
      kind: "uncategorized",
    });
  });
});
