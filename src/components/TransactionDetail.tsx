import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import { escapeString as esc } from "../usecases/escape-string";
import { formatDate } from "../usecases/format-date";
import type { CategorySetting } from "../models/settings";
import type { Transaction } from "../models/transaction";
import { getTransactionView, getKindColor } from "./transaction-view";

interface TransactionDetailProps extends HTMLAttributes<HTMLDivElement> {
  transaction: Transaction;
  kindColors: ReadonlyMap<string, string>;
  dragHandle?: ReactNode;
}

export const TransactionDetail = forwardRef<HTMLDivElement, TransactionDetailProps>(function TransactionDetail({ transaction, kindColors, dragHandle, className, ...props }, ref) {
  const view = getTransactionView(transaction);
  return <div ref={ref} className={`transaction-detail${className ? ` ${className}` : ""}`} title={transaction.bankLabel} {...props}>
    {dragHandle}
    <span className={`operation-icon ${view.direction}`} style={{ color: getKindColor(transaction, kindColors) }} aria-hidden="true">
      {view.sign === "+" ? "↑" : "↓"}
    </span>
    <time>{formatDate(transaction.date)}</time>
    <span className="mini-description">{esc(transaction.bankLabel)}</span>
    <strong className={view.direction === "credit" ? "green-text" : ""}>{view.sign}{view.amount}</strong>
  </div>;
});

interface TransactionDetailCellsProps {
  transaction: Transaction;
  categories: readonly CategorySetting[];
  kindColors: ReadonlyMap<string, string>;
  categoryContent: ReactNode;
  actionsContent: ReactNode;
  dragHandle?: ReactNode;
}

export function TransactionDetailCells({ transaction, categories, kindColors, categoryContent, actionsContent, dragHandle }: TransactionDetailCellsProps) {
  const view = getTransactionView(transaction, categories);
  return <>
    <td className="transaction-drag-cell">{dragHandle}</td>
    <td>{formatDate(transaction.date)}</td>
    <td>
      <span className={`operation-icon ${view.direction}`} style={{ color: getKindColor(transaction, kindColors) }} aria-hidden="true">
        {view.sign === "+" ? "↑" : "↓"}
      </span>
      <span className="table-label" title={esc(transaction.bankLabel)}>{esc(transaction.bankLabel)}</span>
    </td>
    <td>{categoryContent}</td>
    <td className={view.direction === "credit" ? "green-text" : undefined}>{view.sign}{view.amount}</td>
    <td>{actionsContent}</td>
  </>;
}
