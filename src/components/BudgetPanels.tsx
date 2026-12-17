import React, { useState } from "react";
import { euro, esc } from "../main";
import { formatDate } from "../usecases/formatDate";
import type { Transaction } from "../store/types";

interface BudgetPanelsProps {
  transactions: Transaction[];
  categories: string[];
  onMoveToCategory: (transactionId: string, newCategory: string) => void;
}

export function BudgetPanels({ transactions, categories, onMoveToCategory }: BudgetPanelsProps) {
  const [dragOverCategory, setDragOverCategory] = useState<string | null>(null);

  const handleDragStart = (e: React.DragEvent, transactionId: string) => {
    e.dataTransfer.setData("text/plain", transactionId);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent, category: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setDragOverCategory(category);
  };

  const handleDragLeave = () => {
    setDragOverCategory(null);
  };

  const handleDrop = (e: React.DragEvent, targetCategory: string) => {
    e.preventDefault();
    setDragOverCategory(null);
    const transactionId = e.dataTransfer.getData("text/plain");
    if (transactionId) {
      onMoveToCategory(transactionId, targetCategory);
    }
  };

  return (
    <section className="budget-panels" id="budget-panels">
      {categories.map(category => {
        const items = [...transactions]
          .filter(t => t.category === category)
          .sort((a, b) => b.date.localeCompare(a.date));
        const byTag = new Map<string, Transaction[]>();
        for (const t of items) {
          const tag = t.tag?.trim() || t.label;
          byTag.set(tag, [...(byTag.get(tag) || []), t]);
        }
        return (
          <section
            className={`panel budget-panel ${dragOverCategory === category ? "drag-over" : ""}`}
            key={category}
            data-category={category}
            onDragOver={(e) => handleDragOver(e, category)}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, category)}
          >
            <div className="budget-heading">
              <h2>{esc(category)}</h2>
              <strong>{euro(items.reduce((n, t) => n + t.amount, 0))}</strong>
            </div>
            {byTag.size
              ? [...byTag.entries()].map(([tag, taggedItems]) => (
                <div className="label-group" key={tag}>
                  <h3>{esc(tag)}</h3>
                  {taggedItems.map(t => (
                    <div
                      className="mini-operation"
                      key={t.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, t.id)}
                      title={t.label}
                    >
                      <span className={`operation-icon ${t.kind === "income" ? "income" : "expense"}`} aria-hidden="true">
                        {t.kind === "income" ? "↑" : "↓"}
                      </span>
                      <time>{formatDate(t.date)}</time>
                      <span className="mini-description">{esc(t.label)}</span>
                      <strong className={t.kind === "income" ? "green-text" : ""}>
                        {t.kind === "income" ? "+" : "−"}{euro(t.amount)}
                      </strong>
                    </div>
                  ))}
                </div>
              ))
              : <p className="hint drop-zone">Déposez une opération ici pour la reclasser.</p>}
          </section>
        );
      })}
    </section>
  );
}
