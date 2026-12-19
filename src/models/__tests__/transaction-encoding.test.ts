import { describe, expect, it } from "vitest";
import { decodeTransactionLabel } from "../transaction-encoding";

describe("decodeTransactionLabel", () => {
  it("repairs UTF-8 bytes decoded as Windows-1252", () => {
    expect(decodeTransactionLabel("PrÃ©lÃ¨vement PayPal")).toBe("Prélèvement PayPal");
    expect(decodeTransactionLabel("PrÃ©lÃ¨vement PayPal Europe S.a.r.l. et Cie S.")).toBe("Prélèvement PayPal Europe S.a.r.l. et Cie S.");
  });

  it("preserves valid Unicode text and avoids replacing the replacement character", () => {
    expect(decodeTransactionLabel("Prélèvement PayPal")).toBe("Prélèvement PayPal");
    expect(decodeTransactionLabel("Pr�l�vement PayPal Europe S.a.r.l. et Cie S."))
      .toBe("Prélèvement PayPal Europe S.a.r.l. et Cie S.");
    expect(decodeTransactionLabel("Pr?l?vement PayPal")).toBe("Pr?l?vement PayPal");
  });
});
