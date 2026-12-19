import { useMemo } from "react";
import { useDraggable, useDroppable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { escapeString as esc } from "../usecases/escape-string";
import { currency } from "../usecases/currency";
import type { Category, Transaction } from "../models/transaction";
import type { CategorySetting } from "../models/settings";
import "./BudgetPanels.css";
import { groupTransactionsByCategory } from "../usecases/group-transactions";
import { TransactionDetail } from "./TransactionDetail";
import { createTransactionDragId, createTransactionTagDropId } from "../usecases/transaction-dnd";
import { useSortable } from "@dnd-kit/sortable";
import { createDashboardCategoryId } from "../usecases/dashboard-dnd";

interface BudgetPanelsProps {
  transactions: Transaction[];
  categories: CategorySetting[];
  kindColors: ReadonlyMap<string, string>;
}

export function BudgetPanels({ transactions, categories, kindColors }: BudgetPanelsProps) {
  const groups = useMemo(() => groupTransactionsByCategory(transactions, categories), [transactions, categories]);

  return <section className="budget-panels" id="budget-panels">
    {groups.filter(categoryGroup => categoryGroup.tags.length > 0).map(categoryGroup => {
      const category = categoryGroup.value;
      return <SortableBudgetPanel key={category} category={category} label={categoryGroup.label} color={categoryGroup.color} total={categoryGroup.total} tags={categoryGroup.tags} kindColors={kindColors} />;
    })}
  </section>;
}

function SortableBudgetPanel({ category, label, color, total, tags, kindColors }: { category: Category; label: string; color: string; total: number; tags: ReturnType<typeof groupTransactionsByCategory>[number]["tags"]; kindColors: ReadonlyMap<string, string> }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: createDashboardCategoryId(category) });
  return <section ref={setNodeRef} className={`panel budget-panel${isDragging ? " is-dragging" : ""}`} style={{ transform: CSS.Transform.toString(transform), transition }} data-category={category}>
        <div className="budget-heading">
          <h2 style={{ color }}>{esc(label)}</h2>
          <div className="budget-heading-actions"><strong>{currency(total)}</strong><button type="button" className="dashboard-drag-handle" {...attributes} {...listeners} aria-label={`Déplacer ${label}`} title={`Déplacer ${label}`}>⠿</button></div>
        </div>
        {tags.map(({ tag, transactions: taggedItems, total: tagTotal }) => <BudgetTagGroup
          key={tag}
          category={category}
          tag={tag}
          total={tagTotal}
          transactions={taggedItems}
          kindColors={kindColors}
        />)}
      </section>;
}

export function BudgetPanelDragPreview({ label, color, total, tags }: { label: string; color: string; total: number; tags: ReturnType<typeof groupTransactionsByCategory>[number]["tags"] }) {
  return <section className="panel budget-panel dashboard-drag-preview" data-category="preview">
    <div className="budget-heading">
      <h2 style={{ color }}>{esc(label)}</h2>
      <strong>{currency(total)}</strong>
    </div>
    {tags.map(({ tag, transactions, total: tagTotal }) => <details key={tag} className="label-group">
      <summary><strong>{esc(tag)}</strong> <span className="amount">{currency(tagTotal)}</span><span className="hint">({transactions.length})</span></summary>
    </details>)}
  </section>;
}

function BudgetTagGroup({
  category,
  tag,
  total,
  transactions,
  kindColors,
}: {
  category: Category;
  tag: string;
  total: number;
  transactions: Transaction[];
  kindColors: ReadonlyMap<string, string>;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: createTransactionTagDropId(category, tag) });
  return <details ref={setNodeRef} className={`label-group${isOver ? " drag-over" : ""}`}>
    <summary><strong>{esc(tag)}</strong> <span className="amount">{currency(total)}</span><span className="hint">({transactions.length})</span></summary>
    {transactions.map(transaction => <BudgetTransaction key={transaction.id} transaction={transaction} kindColors={kindColors} />)}
  </details>;
}

function BudgetTransaction({ transaction, kindColors }: { transaction: Transaction; kindColors: ReadonlyMap<string, string> }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: createTransactionDragId(transaction.id) });
  return <TransactionDetail
    transaction={transaction}
    kindColors={kindColors}
    dragHandle={<button type="button" className="transaction-drag-handle" {...attributes} {...listeners} aria-label="Déplacer l’opération" title="Déplacer l’opération">⠿</button>}
    ref={setNodeRef}
    className={isDragging ? "is-dragging" : undefined}
    style={{ transform: CSS.Translate.toString(transform) }}
  />;
}
