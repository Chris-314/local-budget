export function parseAmount(value: string): number | null {
  const source = value.trim();
  if (!source) return null;

  const negativeByParentheses = /^\(.*\)$/.test(source);
  const normalized = source
    .replace(/[€\u00a0\u202f\s']/g, "")
    .replace(/[()]/g, "")
    .replace(/−/g, "-");
  if (!/^[+-]?(?:\d+(?:[.,]\d*)?|[.,]\d+)$/.test(normalized)) return null;

  const amount = Number(normalized.replace(",", "."));
  if (!Number.isFinite(amount)) return null;
  return negativeByParentheses ? -Math.abs(amount) : amount;
}
