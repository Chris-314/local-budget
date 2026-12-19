import { describe, expect, it } from "vitest";
import { getInitialLanguage } from "../language";

describe("getInitialLanguage", () => {
  it("prefers saved language and detects French prefixes", () => {
    expect(getInitialLanguage({ getItem: () => "en" }, "fr-FR")).toBe("en");
    expect(getInitialLanguage({ getItem: () => null }, "fr-CA")).toBe("fr");
    expect(getInitialLanguage(undefined, "de-DE")).toBe("en");
  });
});
