import type { Transaction } from "../models/transaction";
import { currency } from "../usecases/currency";
import { formatDate } from "../usecases/format-date";
import { getTransactionDirection } from "../usecases/get-transaction-direction";
import { useLanguage } from "../i18n";

interface RulePreviewProps {
  transactions: Transaction[];
  isCreation: boolean;
}

export function RulePreview({ transactions, isCreation }: RulePreviewProps) {
  const { t } = useLanguage();
  return <section className="rule-preview" aria-live="polite">
    <h3>{t.settings.impacted} <span className="hint">({transactions.length})</span></h3>
    {isCreation && <p className="hint">{t.settings.creationHint}</p>}
    {transactions.length > 0 ? <div className="rule-preview-transactions">{transactions.slice(0, 10).map(transaction => {
      const credit = getTransactionDirection(transaction) === "credit";
      return <div className="rule-preview-transaction" key={transaction.id}>
        <time>{formatDate(transaction.date)}</time>
        <span>{transaction.bankLabel}</span>
        <strong className={credit ? "green-text" : undefined}>{credit ? "+" : "−"}{currency(Math.abs(transaction.amount))}</strong>
      </div>;
    })}</div> : <p className="hint">{t.settings.noMatches}</p>}
  </section>;
}
