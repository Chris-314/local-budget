import type React from "react";
import { useState } from "react";
import type { ImportIssue } from "../usecases/parse-transaction";
import type { LabelRule } from "../label-rules";
import type { Transaction, Category, Kind } from "../models/transaction";
import type { BudgetBackup } from "../store/transactions/slice";
import { useAppDispatch } from "../store/hooks";
import {
  addTransaction,
  addTransactions,
  deleteTransaction,
  replaceBudgetBackup,
  setDate,
  setTransactions,
  updateTransaction,
} from "../store/transactions/slice";
import { downloadImportIssues, importTransactions } from "../utils/import-transactions";
import { useConfirmDialog } from "../components/ConfirmDialog";
import { useLanguage } from "../i18n";
import { persistBudgetState } from "../store";

interface UseBudgetActionsOptions {
  transactions: Transaction[];
  rules: LabelRule[];
  exportData: BudgetBackup;
}

export function useBudgetActions({ transactions, rules, exportData }: UseBudgetActionsOptions) {
  const dispatch = useAppDispatch();
  const { confirm } = useConfirmDialog();
  const { t, setLanguage } = useLanguage();
  const [notice, setNotice] = useState("");
  const [importIssues, setImportIssues] = useState<ImportIssue[]>([]);

  function addOperation(event: React.FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    dispatch(addTransaction({
      id: crypto.randomUUID(),
      date: new Date(`${String(data.get("date"))}T00:00:00`).getTime(),
      category: String(data.get("category")).trim() || "uncategorized",
      bankLabel: String(data.get("bankLabel")).trim(),
      dateCreated: Date.now(),
      tag: String(data.get("tag") || "").trim() || null,
      amount: Number(data.get("amount")),
      kind: data.get("kind") as Kind,
    }));
  }

  async function deleteOperation(id: string): Promise<void> {
    if (await confirm(t.dialogs.deleteOperation)) dispatch(deleteTransaction(id));
  }

  function moveToCategory(transactionId: string, category: Category, tag: string, kind?: Kind): void {
    dispatch(updateTransaction({ id: transactionId, category, tag, kind }));
  }

  function changeDate(date: Date): void {
    dispatch(setDate({ month: date.getMonth(), year: date.getFullYear() }));
  }

  async function recategorize(): Promise<void> {
    const { applyLabelRule } = await import("../usecases/apply-label-rules");
    if (!await confirm(t.dialogs.recategorize)) return;
    dispatch(setTransactions(transactions.map(transaction => applyLabelRule(transaction, rules))));
  }

  async function importFile(file: File): Promise<void> {
    setNotice(t.notices.importProgress);
    try {
      if (file.name.toLowerCase().endsWith(".json")) {
        const { parseBudgetBackup } = await import("../usecases/import-budget-backup");
        const backup = parseBudgetBackup(await file.text());
        dispatch(replaceBudgetBackup(backup));
        persistBudgetState();
        if (backup.language) setLanguage(backup.language);
        setImportIssues([]);
        setNotice(t.notices.backupRestored);
        return;
      }
      const result = await importTransactions(file, rules);
      dispatch(addTransactions(result.transactions));
      setImportIssues(result.issues);
      setNotice(t.notices.importDone(result.transactions.length, result.issues.length));
    } catch (error) {
      setNotice(t.notices.importFailed((error as Error).message));
    }
  }

  function exportBackup(): void {
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "budget-backup.json";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
  }

  return {
    notice,
    setNotice,
    importIssues,
    addOperation,
    deleteOperation,
    moveToCategory,
    changeDate,
    recategorize,
    importFile,
    exportBackup,
    downloadImportIssues: () => downloadImportIssues(importIssues),
  };
}
