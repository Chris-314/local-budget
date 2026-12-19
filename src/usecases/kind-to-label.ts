import { Kind } from "../models/transaction";


const kindLabels: Partial<Record<Kind, string>> = {
  income: "Revenus",
  usual: "Dépenses courantes",
  exceptional: "Dépenses exceptionnelles",
  transfer: "Transferts",
  subscription: "Abonnements",
  uncategorized: "Non catégorisées",
};


export function kindToLabel(kind: Kind): string {
  return kindLabels[kind] || kind;
}