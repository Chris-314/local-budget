import React, { useState } from "react";
import { euro, esc } from "../main";
import { formatDate } from "../usecases/formatDate";
import type { Transaction } from "../store/types";

interface OperationsTableProps {
  transactions: Transaction[];
  categories: string[];
  onDelete: (id: string) => void;
  onRetag: (id: string, category: string, tag: string) => void;
}

export function OperationsTable({ transactions, categories, onDelete, onRetag }: OperationsTableProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editCategory, setEditCategory] = useState("");
  const [editTag, setEditTag] = useState("");

  const startEdit = (t: Transaction) => {
    setEditingId(t.id);
    setEditCategory(t.category);
    setEditTag(t.tag || "");
  };

  const saveEdit = () => {
    if (editingId) {
      onRetag(editingId, editCategory, editTag);
      setEditingId(null);
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  return (
    <details className="panel operations-details">
      <summary><strong>Opérations</strong> <span className="hint">({transactions.length})</span></summary>
      <div className="table-wrap"><table><thead><tr>
        <th>Date</th><th>Libellé</th><th>Catégorie</th><th>Montant</th><th></th>
      </tr></thead><tbody>
        {transactions.length === 0 ? (
          <tr><td colSpan={5} className="hint">Aucune opération pour ce mois.</td></tr>
        ) : transactions.sort((a, b) => b.date.localeCompare(a.date)).map(t => (
          <tr key={t.id} draggable="true" onDragStart={e => e.dataTransfer?.setData("text/plain", t.id)}>
            <td>{formatDate(t.date)}</td>
            <td>
              <span className={`operation-icon ${t.kind === "income" ? "income" : "expense"}`} aria-hidden="true">
                {t.kind === "income" ? "↑" : "↓"}
              </span>
              <span className="table-label" title={esc(t.label)}>{esc(t.label)}</span>
            </td>
            <td>
              {editingId === t.id ? (
                <div className="edit-inline">
                  <select value={editCategory} onChange={e => setEditCategory(e.target.value)}>
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <input
                    type="text"
                    value={editTag}
                    onChange={e => setEditTag(e.target.value)}
                    placeholder="Tag (optionnel)"
                    className="edit-tag-input"
                  />
                  <button className="save-btn" onClick={saveEdit} title="Enregistrer">✓</button>
                  <button className="cancel-btn" onClick={cancelEdit} title="Annuler">✕</button>
                </div>
              ) : (
                <span className="category-display" onClick={() => startEdit(t)} title="Cliquer pour modifier">
                  <span className="pill">{t.category}</span>
                  {t.tag && <span className="tag-label">{t.tag}</span>}
                </span>
              )}
            </td>
            <td className={t.kind === "income" ? "green-text" : undefined}>{t.kind === "income" ? "+" : "−"}{euro(t.amount)}</td>
            <td><button className="delete" data-id={t.id} aria-label="Supprimer" onClick={() => onDelete(t.id)}>×</button></td>
          </tr>
        ))}
      </tbody></table></div>
    </details>
  );
}
