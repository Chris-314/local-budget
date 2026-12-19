import { describe, expect, it } from "vitest";
import { getInitialTheme } from "../theme";

describe("getInitialTheme", () => {
  it("prefers a saved theme over system preference", () => {
    expect(getInitialTheme({ getItem: () => "light" }, true)).toBe("light");
    expect(getInitialTheme({ getItem: () => "dark" }, false)).toBe("dark");
  });

  it("uses system preference when no valid choice is saved", () => {
    expect(getInitialTheme({ getItem: () => null }, true)).toBe("dark");
    expect(getInitialTheme(undefined, false)).toBe("light");
  });
});
