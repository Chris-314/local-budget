const TRANSACTION_PREFIX = "transaction:";
const TAG_PREFIX = "transaction-tag:";

export function createTransactionDragId(transactionId: string): string {
  return `${TRANSACTION_PREFIX}${transactionId}`;
}

export function getTransactionId(value: string | number): string | null {
  const id = String(value);
  return id.startsWith(TRANSACTION_PREFIX) ? id.slice(TRANSACTION_PREFIX.length) : null;
}

export function createTransactionTagDropId(category: string, tag: string): string {
  return `${TAG_PREFIX}${JSON.stringify([category, tag])}`;
}

export function getTransactionTagDrop(value: string | number): { category: string; tag: string } | null {
  const id = String(value);
  if (!id.startsWith(TAG_PREFIX)) return null;
  try {
    const parsed: unknown = JSON.parse(id.slice(TAG_PREFIX.length));
    if (Array.isArray(parsed) && typeof parsed[0] === "string" && typeof parsed[1] === "string") {
      return { category: parsed[0], tag: parsed[1] };
    }
  } catch {
    return null;
  }
  return null;
}
