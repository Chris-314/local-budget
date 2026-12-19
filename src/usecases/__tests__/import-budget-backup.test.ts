import { describe, expect, it } from "vitest";
import { parseBudgetBackup } from "../import-budget-backup";

const backup = {
  transactions: [],
  rules: [{ pattern: "market", tag: "Groceries", category: "food", kind: "usual" }],
  kinds: [
    { value: "uncategorized", label: "Uncategorized", color: "#999999" },
    { value: "usual", label: "Usual", color: "#111111" },
  ],
  categories: [
    { value: "uncategorized", label: "Uncategorized", color: "#999999" },
    { value: "food", label: "Food", color: "#222222" },
  ],
};

describe("JSON budget backup import", () => {
  it("parses a complete backup for replacing the current budget", () => {
    expect(parseBudgetBackup(JSON.stringify(backup))).toMatchObject({
      transactions: [],
      rules: backup.rules,
      kinds: [expect.objectContaining({ value: "uncategorized", label: "Non catégorisées", color: "#9ba4b5" }), backup.kinds[1]],
      categories: [expect.objectContaining({ value: "uncategorized", label: "À classer", color: "#9ba4b5" }), backup.categories[1]],
    });
  });

  it("rejects rule references to missing settings", () => {
    const invalid = { ...backup, rules: [{ ...backup.rules[0], category: "missing" }] };
    expect(() => parseBudgetBackup(JSON.stringify(invalid))).toThrow(/référencer/);
  });

  it("rejects malformed JSON and incomplete backups", () => {
    expect(() => parseBudgetBackup("{" )).toThrow(/JSON est invalide/);
    expect(() => parseBudgetBackup(JSON.stringify({ transactions: [] }))).toThrow(/sauvegarde de budget valide/);
  });

  it("restores the reserved uncategorized settings when a backup overrides them", () => {
    const overridden = {
      ...backup,
      language: "en",
      kinds: backup.kinds.map(kind => kind.value === "uncategorized" ? { ...kind, label: "Custom type", color: "#000000" } : kind),
      categories: backup.categories.map(category => category.value === "uncategorized" ? { ...category, label: "Custom category", color: "#000000" } : category),
    };
    const parsed = parseBudgetBackup(JSON.stringify(overridden));

    expect(parsed.kinds[0]).toMatchObject({ value: "uncategorized", label: "Uncategorized", color: "#9ba4b5" });
    expect(parsed.categories[0]).toMatchObject({ value: "uncategorized", label: "Uncategorized", color: "#9ba4b5" });
  });
});
