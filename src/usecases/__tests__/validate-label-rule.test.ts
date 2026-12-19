import { describe, expect, it } from "vitest";
import { validateLabelRule } from "../validate-label-rule";

const categories = [{ value: "food", label: "Alimentation", color: "#ffffff" }];
const kinds = [{ value: "usual", label: "Courantes", color: "#ffffff" }];

describe("validateLabelRule", () => {
  it("accepts a complete rule with configured references", () => {
    expect(validateLabelRule({ pattern: "market", flags: "i", tag: "Courses", category: "food", kind: "usual" }, categories, kinds)).toBeNull();
  });

  it("rejects missing fields, invalid regex, and unknown references", () => {
    expect(validateLabelRule({ pattern: "", flags: "i", tag: "", category: "food", kind: "usual" }, categories, kinds)).toContain("inclure");
    expect(validateLabelRule({ pattern: "[", flags: "i", tag: "Test", category: "food", kind: "usual" }, categories, kinds)).toContain("invalide");
    expect(validateLabelRule({ pattern: "test", flags: "i", tag: "Test", category: "other", kind: "usual" }, categories, kinds)).toContain("présentes");
  });
});
