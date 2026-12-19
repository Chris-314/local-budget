import { describe, expect, it } from "vitest";
import { importTransactions } from "../import-transactions";
import { labelRules } from "../../label-rules";

describe("statement imports", () => {
  it("applies the first matching label rule to imported transactions", async () => {
    const file = new File([
      "Date;Libellé;Débit;Crédit\n01/05/2026;CARREFOUR MARKET;24,50;",
    ], "statement.csv", { type: "text/csv" });

    const result = await importTransactions(file, labelRules);

    expect(result.issues).toEqual([]);
    expect(result.transactions).toHaveLength(1);
    expect(result.transactions[0]).toMatchObject({
      bankLabel: "CARREFOUR MARKET",
      category: "alimentation",
      kind: "usual",
      tag: "Courses",
    });
  });
});
