import { describe, expect, it } from "vitest";
import { getTransactionDirection } from "../get-transaction-direction";

describe("getTransactionDirection", () => {
  it("uses the signed amount regardless of kind", () => {
    expect(getTransactionDirection({ amount: 4 })).toBe("credit");
    expect(getTransactionDirection({ amount: -4 })).toBe("debit");
    expect(getTransactionDirection({ amount: 0 })).toBe("credit");
  });
});
