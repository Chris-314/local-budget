import type { CategorySetting } from "../models/settings";
import type { Transaction } from "../models/transaction";
import { getTransactionDirection } from "./get-transaction-direction";
import { UNCATEGORIZED } from "../models/settings";

export interface TransactionTagGroup {
  tag: string;
  transactions: Transaction[];
  total: number;
}

export interface TransactionCategoryGroup extends CategorySetting {
  transactions: Transaction[];
  total: number;
  tags: TransactionTagGroup[];
}

export function groupTransactionsByCategory(
  transactions: Transaction[],
  categories: CategorySetting[],
): TransactionCategoryGroup[] {
  const categorySettings = new Map(categories.map(category => [category.value, category]));
  const grouped = new Map<string, Map<string, Transaction[]>>();

  for (const transaction of transactions) {
    const category = transaction.category || UNCATEGORIZED;
    const tag = transaction.tag?.trim() || transaction.bankLabel;
    let tags = grouped.get(category);
    if (!tags) {
      tags = new Map();
      grouped.set(category, tags);
    }
    const taggedTransactions = tags.get(tag) ?? [];
    taggedTransactions.push(transaction);
    tags.set(tag, taggedTransactions);
  }

  const categoryValues = [...new Set([...categories.map(category => category.value), ...grouped.keys()])];
  return categoryValues.map(value => {
    const setting = categorySettings.get(value) ?? { value, label: value, color: "#9ba4b5" };
    const tags = [...(grouped.get(value) ?? new Map<string, Transaction[]>())].map(([tag, taggedTransactions]) => ({
      tag,
      transactions: taggedTransactions,
      total: taggedTransactions.reduce((sum, transaction) => sum + transaction.amount, 0),
    }));
    const groupedTransactions = tags.flatMap(group => group.transactions);
    return {
      ...setting,
      transactions: groupedTransactions,
      total: groupedTransactions.reduce((sum, transaction) => sum + transaction.amount, 0),
      tags,
    };
  });
}
