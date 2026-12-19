import { describe, expect, it } from "vitest";
import { operationMatches } from "../operation-filter";

const transaction = { id: "1", date: 0, dateCreated: 0, bankLabel: "Café du marché", amount: -4, category: "food", tag: "Courses", kind: "usual" };
const categories = [{ value: "food", label: "Alimentation", color: "#ffffff" }];
const kinds = [{ value: "usual", label: "Dépenses courantes", color: "#ffffff" }];

describe("operationMatches", () => {
  it("matches displayed labels and ignores accents/case", () => {
    expect(operationMatches(transaction, { label: "cafe", category: "ALIMENTATION", kind: "courantes" }, categories, kinds)).toBe(true);
    expect(operationMatches(transaction, { label: "inconnu", category: "", kind: "" }, categories, kinds)).toBe(false);
  });
});
