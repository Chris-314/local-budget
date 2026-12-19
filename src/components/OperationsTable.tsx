import { useMemo, useState } from "react";
import type { Transaction, Kind, Category } from "../models/transaction";
import type { CategorySetting } from "../models/settings";
import type { KindSetting } from "../models/settings";
import "./OperationsTable.css";
import { TransactionRow } from "./TransactionRow";
import { operationMatches, type OperationQueries } from "../usecases/operation-filter";
import { AutocompleteInput } from "./AutocompleteInput";
import { ToggleSwitch } from "./ToggleSwitch";
import { useLanguage } from "../i18n";

interface OperationsTableProps {
  transactions: Transaction[];
  categories: CategorySetting[];
  kinds: readonly KindSetting[];
  kindColors: ReadonlyMap<string, string>;
  onDelete: (id: string) => void;
  onRetag: (id: string, category: Category, tag: string, kind: Kind) => void;
  tags: readonly string[];
}

export function OperationsTable({ transactions, categories, kinds, kindColors, onDelete, onRetag, tags }: OperationsTableProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [labelQuery, setLabelQuery] = useState("");
  const [categoryQuery, setCategoryQuery] = useState("");
  const [kindQuery, setKindQuery] = useState("");
  const [hideNonMatches, setHideNonMatches] = useState(false);
  const { t } = useLanguage();
  const labelSuggestions = useMemo(() => [...new Set(transactions.flatMap(transaction => [transaction.bankLabel, transaction.tag ?? ""]).filter(Boolean))].sort((a, b) => a.localeCompare(b)), [transactions]);
  const queries: OperationQueries = { label: labelQuery, category: categoryQuery, kind: kindQuery };
  const filteredTransactions = useMemo(() => transactions.map(transaction => {
    const matches = operationMatches(transaction, queries, categories, kinds);
    return { transaction, matches };
  }), [categoryQuery, categories, kindQuery, kinds, labelQuery, transactions]);
  const hasFilters = Boolean(labelQuery.trim() || categoryQuery.trim() || kindQuery.trim());
  const visibleCount = filteredTransactions.filter(item => item.matches).length;
  const startEdit = (t: Transaction) => {
    setEditingId(t.id);
  };

  const saveEdit = (category: Category, tag: string, kind: Kind) => {
    if (editingId) {
      onRetag(editingId, category, tag, kind);
      setEditingId(null);
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  return (
    <details className="panel operations-details">
      <summary><strong>{t.operations.title}</strong> <span className="hint">({transactions.length})</span></summary>
      <div className="operation-filters" aria-label="Filtrer les opérations">
        <label htmlFor="operation-label-filter">{t.operations.label}
          <AutocompleteInput
            id="operation-label-filter"
            listId="operation-label-suggestions"
            value={labelQuery}
            options={labelSuggestions.map(suggestion => ({ value: suggestion, label: suggestion }))}
            onChange={setLabelQuery}
            placeholder={t.operations.search}
          />
        </label>
        <label htmlFor="operation-category-filter">{t.operations.category}
          <select id="operation-category-filter" value={categoryQuery} onChange={event => setCategoryQuery(event.target.value)}>
            <option value="">{t.operations.all}</option>
            {categories.map(category => <option key={category.value} value={category.value}>{category.label}</option>)}
          </select>
        </label>
        <label htmlFor="operation-kind-filter">{t.operations.kind}
          <select id="operation-kind-filter" value={kindQuery} onChange={event => setKindQuery(event.target.value)}>
            <option value="">{t.operations.all}</option>
            {kinds.map(kind => <option key={kind.value} value={kind.value}>{kind.label}</option>)}
          </select>
        </label>
        <ToggleSwitch className="filter-toggle" checked={hideNonMatches} onChange={setHideNonMatches} label={t.operations.hideUnmatched} />
        {hasFilters && <span className="filter-count" role="status">{t.operations.matches(visibleCount, transactions.length)}</span>}
      </div>
      <div className="table-wrap"><table><colgroup><col className="transaction-drag-column" /><col className="transaction-date-column" /><col className="transaction-label-column" /><col className="transaction-category-column" /><col className="transaction-amount-column" /><col className="transaction-actions-column" /></colgroup><thead><tr>
        <th aria-label={t.actions.move}></th><th>Date</th><th>{t.operations.label}</th><th>{t.operations.category}</th><th>{t.operations.amount}</th><th></th>
      </tr></thead><tbody>
          {transactions.length === 0 ? (
            <tr><td colSpan={6} className="hint">{t.operations.empty}</td></tr>
          ) : filteredTransactions.map(({ transaction: t, matches }) => {
            if (hideNonMatches && !matches) return null;
            return <TransactionRow
            key={t.id}
            transaction={t}
            categories={categories}
            kinds={kinds}
            tags={tags}
            kindColors={kindColors}
            editing={editingId === t.id}
            onStartEdit={startEdit}
            onSaveEdit={saveEdit}
            onCancelEdit={cancelEdit}
            onDelete={() => onDelete(t.id)}
            className={!matches && hasFilters ? "operation-row-dimmed" : undefined}
          />;
          })}
          {transactions.length > 0 && hideNonMatches && hasFilters && visibleCount === 0 && <tr><td colSpan={6} className="hint">{t.operations.none}</td></tr>}
        </tbody></table></div>
    </details>
  );
}
