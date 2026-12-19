import { Kind } from "../models/transaction";


const kindColors: Partial<Record<Kind, string>> = {
  income: "green",
  usual: "blue",
  exceptional: "red",
  transfer: "purple",
  subscription: "orange",
  uncategorized: "gray",
};


export function kindToColor(kind: Kind): string {
  return kindColors[kind] || "gray";
}