import { currency } from "../usecases/currency";
import type { Transaction } from "../models/transaction";
import { kindToLabel } from "../usecases/kind-to-label";
import { kindToColor } from "../usecases/kind-to-color";
import { sumTransactions, transactionNet } from "../usecases/sum-transaction";
import type { KindSetting } from "../models/settings";
import styles from "./SummaryCards.module.css";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { createDashboardKindId } from "../usecases/dashboard-dnd";

export function SummaryCards({
  transactions,
  kinds,
}: {
  transactions: Transaction[];
  kinds: KindSetting[];
}) {
  const allSums = kinds.reduce(
    (result, kind) => ({
      ...result,
      [kind.value]: {
        total: sumTransactions(transactions, kind.value),
        label: kind.label || kindToLabel(kind.value),
        color: kind.color || kindToColor(kind.value),
      },
    }),
    {} as Record<string, { total: number; label: string; color: string }>,
  );

  const remaining = transactionNet(transactions);

  return (
    <section className={styles.cards}>
      {kinds.map((kind) => {
        const { color, label, total } = allSums[kind.value];

        return <SortableSummaryCard key={kind.value} kind={kind} label={label} total={total} color={color} />;
      })}

      <article className={`${styles.card} ${styles.pink}`}>
        <small>Reste après dépenses</small>
        <strong>{currency(remaining)}</strong>
      </article>
    </section>
  );
}

function SortableSummaryCard({ kind, label, total, color }: { kind: KindSetting; label: string; total: number; color: string }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: createDashboardKindId(kind.value) });
  return (
          <article ref={setNodeRef} className={`${styles.card}${isDragging ? ` ${styles.isDragging}` : ""}`} style={{ borderTop: `4px solid ${color}`, transform: CSS.Transform.toString(transform), transition }}>
            <button type="button" className={styles.dashboardDragHandle} {...attributes} {...listeners} aria-label={`Déplacer ${label}`} title={`Déplacer ${label}`}>⠿</button>
            <small>{label}</small>
            <strong>{currency(total)}</strong>
          </article>
        );
}

export function SummaryCardDragPreview({ kind, label, total, color }: { kind: KindSetting; label: string; total: number; color: string }) {
  return <article className={`${styles.card} ${styles.dragPreview}`} style={{ borderTop: `4px solid ${color}` }}>
    <span className={styles.dashboardDragHandle} aria-hidden="true">⠿</span>
    <small>{label}</small>
    <strong>{currency(total)}</strong>
  </article>;
}