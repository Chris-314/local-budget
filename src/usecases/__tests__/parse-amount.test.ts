import { describe, expect, it } from "vitest";
import { parseAmount } from "../parse-amount";

describe("parseAmount", () => {
  it.each([
    ["1 234,56 €", 1234.56],
    ["-42,10", -42.1],
    ["(19.95)", -19.95],
    ["−0,50", -0.5],
    ["", null],
    ["12,3,4", null],
    ["1e3", null],
  ])("parses %s as %s", (input, expected) => {
    expect(parseAmount(input)).toBe(expected);
  });
});
