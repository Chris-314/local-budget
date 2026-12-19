const KIND_PREFIX = "dashboard-kind:";
const CATEGORY_PREFIX = "dashboard-category:";

export function createDashboardKindId(value: string): string { return `${KIND_PREFIX}${value}`; }
export function createDashboardCategoryId(value: string): string { return `${CATEGORY_PREFIX}${value}`; }
export function getDashboardKindValue(value: string | number): string | null {
  const id = String(value);
  return id.startsWith(KIND_PREFIX) ? id.slice(KIND_PREFIX.length) : null;
}
export function getDashboardCategoryValue(value: string | number): string | null {
  const id = String(value);
  return id.startsWith(CATEGORY_PREFIX) ? id.slice(CATEGORY_PREFIX.length) : null;
}
