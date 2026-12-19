import { describe, expect, it } from "vitest";
import { chartPalette } from "../chart-theme";

describe("chartPalette", () => {
  it("uses the configured seed first and theme colors for remaining segments", () => {
    const theme = { text: "#111", muted: "#222", surface: "#fff", border: "#ddd", primary: "#06c", accent: "#e70" };
    expect(chartPalette(theme, "#abc")).toEqual(["#abc", "#e70", "#06c", "#222", "#ddd"]);
  });
});
