import React from "react";
import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { kindToLabel } from "../usecases/kind-to-label";
import type { Transaction, Kind, Category } from "../models/transaction";
import type { CategorySetting, KindSetting } from "../models/settings";
import { TransactionDetailCells } from "./TransactionDetail";
import { createTransactionDragId } from "../usecases/transaction-dnd";
import { AutocompleteInput } from "./AutocompleteInput";
import { settingOptions } from "./setting-options";
import { Button } from "./Button";
import { useLanguage } from "../i18n";

interface TransactionRowProps {
  transaction: Transaction;
  categories: readonly CategorySetting[];
  kinds: readonly KindSetting[];
  tags: readonly string[];
  kindColors: ReadonlyMap<string, string>;
  editing: boolean;
  onStartEdit: (transaction: Transaction) => void;
  onSaveEdit: (category: Category, tag: string, kind: Kind) => void;
  onCancelEdit: () => void;
  onDelete: () => void;
  className?: string;
}

export function TransactionRow({
  transaction,
  categories,
  kinds,
  tags,
  kindColors,
  editing,
  onStartEdit,
  onSaveEdit,
  onCancelEdit,
  onDelete,
  className,
}: TransactionRowProps) {
  const { t } = useLanguage();
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: createTransactionDragId(transaction.id) });
  const [editCategory, setEditCategory] = React.useState<Category>(transaction.category ?? "uncategorized");
  const [editKind, setEditKind] = React.useState<Kind>(transaction.kind);
  const [editTag, setEditTag] = React.useState(transaction.tag ?? "");

  React.useEffect(() => {
    if (!editing) return;
    setEditCategory(transaction.category ?? "uncategorized");
    setEditKind(transaction.kind);
    setEditTag(transaction.tag ?? "");
  }, [editing, transaction.category, transaction.kind, transaction.tag]);

  return (
    <tr
      ref={setNodeRef}
      className={[className, isDragging ? "is-dragging" : ""].filter(Boolean).join(" ") || undefined}
      style={{ transform: CSS.Translate.toString(transform) }}
    >
      <TransactionDetailCells
        transaction={transaction}
        categories={categories}
        kindColors={kindColors}
        dragHandle={<button type="button" className="transaction-drag-handle" {...attributes} {...listeners} aria-label="Déplacer l’opération" title="Déplacer l’opération">⠿</button>}
        categoryContent={editing ? (
          <div className="edit-inline">
            <AutocompleteInput value={editCategory} options={settingOptions(categories)} onChange={setEditCategory} />
            <AutocompleteInput value={editTag} options={tags.map(tag => ({ value: tag, label: tag }))} onChange={setEditTag} placeholder="Tag (optionnel)" className="edit-tag-input" />
            <AutocompleteInput value={editKind} options={settingOptions(kinds)} onChange={setEditKind} />
            <Button variant="icon" className="save-btn" onClick={() => onSaveEdit(editCategory, editTag, editKind)} title={t.actions.save} aria-label={t.actions.save}>✓</Button>
            <Button variant="icon" className="cancel-btn" onClick={onCancelEdit} title={t.actions.cancel} aria-label={t.actions.cancel}>✕</Button>
          </div>
        ) : (
          <span className="category-display" onClick={() => onStartEdit(transaction)} title="Cliquer pour modifier">
            <span className="pill">{categories.find(category => category.value === transaction.category)?.label ?? transaction.category}</span>
            {transaction.tag && <span className="tag-label">{transaction.tag}</span>}
          </span>
        )}
        actionsContent={<Button variant="danger" className="icon-button" data-id={transaction.id} aria-label={t.actions.delete} title={t.actions.delete} onClick={onDelete}>×</Button>}
      />
    </tr>
  );
}
