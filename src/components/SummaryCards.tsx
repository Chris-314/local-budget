import React from "react";
import { euro } from "../main";
import type { Transaction, Kind } from "../store/types";

export function SummaryCards({ transactions }: { transactions: Transaction[] }) {
  const sum = (kind: Kind) => transactions.filter(t => t.kind === kind).reduce((n, t) => n + t.amount, 0);
  const income = sum("income"), spend = sum("expense"), special = sum("exceptional");
  return (
    <section className="cards">
      <article className="card green"><small>Revenus</small><strong id="income">{euro(income)}</strong></article>
      <article className="card"><small>Dépenses courantes</small><strong id="spend">{euro(spend)}</strong></article>
      <article className="card orange"><small>Dépenses exceptionnelles</small><strong id="special">{euro(special)}</strong></article>
      <article className="card pink"><small>Reste après dépenses</small><strong id="remaining">{euro(income - spend - special)}</strong></article>
    </section>
  );
}
