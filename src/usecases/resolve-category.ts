import type { Category, Kind } from "../models/transaction";
import { UNCATEGORIZED } from "../models/settings";

export function resolveCategory(category: Category | null | undefined, kind: Kind): Category {
  void kind;
  return category ?? UNCATEGORIZED;
}
