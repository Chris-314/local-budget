import { describe, expect, it } from "vitest";
import type { CategorySetting } from "../../models/settings";
import type { Category, Transaction } from "../../models/transaction";
import { groupTransactionsByCategory } from "../group-transactions";
import { resolveCategory } from "../resolve-category";

const categories: CategorySetting[] = [
  { value: "food", label: "Food", color: "#123456" },
  { value: "uncategorized", label: "Uncategorized", color: "#999999" },
  { value: "empty", label: "Empty category", color: "#abcdef" },
];

function transaction(id: string, category: Category | null, tag: string | null, amount: number): Transaction {
  return { id, date: 1, dateCreated: 1, bankLabel: `Bank ${id}`, amount, category, tag, kind: "usual" };
}

describe("groupTransactionsByCategory", () => {
  it("groups by configured category and display tag while totaling amounts", () => {
    const result = groupTransactionsByCategory([
      transaction("1", "food", "Market", -12),
      transaction("2", "food", "Market", -8),
      transaction("3", "food", "Bakery", -4),
    ], categories);

    expect(result[0]).toMatchObject({
      value: "food",
      label: "Food",
      color: "#123456",
      total: -24,
      tags: [
        { tag: "Market", total: -20 },
        { tag: "Bakery", total: -4 },
      ],
    });

  });

  it("keeps empty categories and groups null categories under uncategorized", () => {
    const result = groupTransactionsByCategory([
      transaction("1", null, null, -5),
    ], categories);

    expect(result.map(category => category.value)).toEqual(["food", "uncategorized", "empty"]);
    expect(result[1].tags[0]).toMatchObject({ tag: "Bank 1", total: -5 });
    expect(result[2]).toMatchObject({ total: 0, tags: [], transactions: [] });
  });

  describe("resolveCategory", () => {
    it("uses the uncategorized fallback for missing references regardless of kind", () => {
      expect(resolveCategory(null, "income")).toBe("uncategorized");
      expect(resolveCategory(undefined, "usual")).toBe("uncategorized");
      expect(resolveCategory("food", "transfer")).toBe("food");
    });
  });

  it("includes transaction categories that are not configured", () => {
    const result = groupTransactionsByCategory([transaction("1", "legacy", "Old tag", 3)], categories);

    expect(result.at(-1)).toMatchObject({ value: "legacy", label: "legacy", total: 3 });
  });

  it("uses one fallback group for null and empty categories", () => {
    const result = groupTransactionsByCategory([
      transaction("1", null, "No category", -2),
      transaction("2", "", "Still no category", -1),
    ], categories);

    expect(result.filter(category => category.value === "uncategorized")).toHaveLength(1);
    expect(result.find(category => category.value === "uncategorized")?.transactions).toHaveLength(2);
  });
});
