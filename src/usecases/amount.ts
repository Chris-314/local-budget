// Pure function to parse amount from string
export function amount(s: string): number {
  const n = Number(s.replace(/\s/g, "").replace(",", ".").replace(/[€]/g, ""));
  return Number.isFinite(n) ? Math.abs(n) : 0;
}
