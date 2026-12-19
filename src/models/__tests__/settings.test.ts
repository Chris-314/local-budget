import { describe, expect, it } from "vitest";
import { createCategorySetting, createInitialSettings, createKindSetting, uniqueSettingLabels } from "../settings";

describe("settings IDs", () => {
  it("creates unique IDs once and leaves them unchanged when labels change", () => {
    const firstKind = createKindSetting("Payroll");
    const secondKind = createKindSetting("Payroll");
    const firstCategory = createCategorySetting("Food");
    const secondCategory = createCategorySetting("Food");

    expect(firstKind.value).not.toBe(secondKind.value);
    expect(firstCategory.value).not.toBe(secondCategory.value);
    expect({ ...firstCategory, label: "Dining" }.value).toBe(firstCategory.value);
  });

  it("keeps the reserved IDs and generates unique IDs for default entries", () => {
    const defaults = createInitialSettings();
    expect(defaults.kinds[0].value).toBe("uncategorized");
    expect(defaults.categories[0].value).toBe("uncategorized");
    expect(new Set(defaults.kinds.map(kind => kind.value)).size).toBe(defaults.kinds.length);
    expect(new Set(defaults.categories.map(category => category.value)).size).toBe(defaults.categories.length);
  });

  it("checks label uniqueness independently of technical IDs", () => {
    expect(uniqueSettingLabels([
      { value: "key-a", label: "Food", color: "#111111" },
      { value: "key-b", label: " food ", color: "#222222" },
    ])).toBe(false);
    expect(uniqueSettingLabels([
      { value: "key-a", label: "Food", color: "#111111" },
      { value: "key-b", label: "Dining", color: "#222222" },
    ])).toBe(true);
  });
});
