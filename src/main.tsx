import React from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import "./style.css";

import { store } from "./store";
import { useAppDispatch, useAppSelector } from "./store/hooks";
import {
  addTransaction,
  addTransactions,
  deleteTransaction,
  moveToCategory,
  retag,
  recategorizeAll,
  setMonth,
  setNotice,
  setCsvLog,
  setSelectedCategory,
} from "./store/transactionsSlice";
import {
  selectMonthTransactions,
  selectMonth,
  selectNotice,
  selectCsvLog,
  selectSelectedCategory,
  selectCategories,
  selectTransactions,
} from "./store/selectors";
import type { Transaction, Kind } from "./store/types";

// Re-export types for components
export type { Transaction, Kind } from "./store/types";

export function euro(n: number) {
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(n);
}
export function esc(s: string) {
  return s.replace(/[&<>"']/g, c => ({
    "&": "&", "<": "<", ">": ">", '"': '"', "'": "'"
  })[c] || c);
}

import { Header } from "./components/Header";
import { Toolbar } from "./components/Toolbar";
import { DialogAdd } from "./components/DialogAdd";
import { SummaryCards } from "./components/SummaryCards";
import { PieChart } from "./components/PieChart";
import { BudgetPanels } from "./components/BudgetPanels";
import { OperationsTable } from "./components/OperationsTable";
import { ThemeProvider } from "./theme";
import { SubChart } from "./components/SubChart";

function App() {
  const dispatch = useAppDispatch();
  const transactions = useAppSelector(selectTransactions);
  const monthTransactions = useAppSelector(selectMonthTransactions);
  const month = useAppSelector(selectMonth);
  const notice = useAppSelector(selectNotice);
  const csvLog = useAppSelector(selectCsvLog);
  const selectedCategory = useAppSelector(selectSelectedCategory);
  const categories = selectCategories();

  const [showDialog, setShowDialog] = React.useState(false);

  function handleAddOperation(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    dispatch(addTransaction({
      date: String(d.get("date")),
      label: String(d.get("label")).trim(),
      tag: String(d.get("tag") || "").trim() || undefined,
      amount: Math.abs(Number(d.get("amount"))),
      kind: d.get("kind") as Kind,
      category: String(d.get("category"))
    }));
    setShowDialog(false);
  }

  function handleDelete(id: string) {
    if (confirm("Supprimer cette opération ?")) {
      dispatch(deleteTransaction(id));
    }
  }

  function handleMoveToCategory(transactionId: string, newCategory: string) {
    dispatch(moveToCategory({ id: transactionId, category: newCategory }));
  }

  function handleRetag(transactionId: string, category: string, tag: string) {
    dispatch(retag({ id: transactionId, category, tag }));
  }

  function handleSliceClick(category: string) {
    dispatch(setSelectedCategory(selectedCategory === category ? null : category));
  }

  function handleRecategorize() {
    if (confirm("Recatégoriser toutes les opérations selon les règles actuelles ?")) {
      dispatch(recategorizeAll());
    }
  }

  async function handleCsvImport(file: File) {
    dispatch(setNotice("Import en cours..."));
    dispatch(setCsvLog([]));
    const { parseCsv } = await import("./usecases/parseCsv");
    const { readCsvFile } = await import("./usecases/readCsvFile");
    const { dateIso } = await import("./usecases/dateIso");
    const { amount } = await import("./usecases/amount");
    const { guessCategory } = await import("./usecases/guessCategory");
    try {
      const text = await readCsvFile(file);
      const rows = parseCsv(text.replace(/^\uFEFF/, ""));
      const hi = rows.findIndex(r => r.some(c => /date d'opération|date d.operation/i.test(c)) && r.some(c => /libellé/i.test(c)));
      if (hi < 0) throw Error("En-tête CSV introuvable.");
      const h = rows[hi].map(x => x.trim().toLocaleLowerCase("fr"));
      const di = h.findIndex(x => x.includes("date"));
      const li = h.findIndex(x => x.includes("libell"));
      const debit = h.findIndex(x => x.includes("débit") || x.includes("debit"));
      const credit = h.findIndex(x => x.includes("crédit") || x.includes("credit"));
      let added = 0, skipped = 0;
      const log: string[] = [];
      const seen = new Set(transactions.map(t => `${t.date}|${t.label}|${t.amount.toFixed(2)}`));
      const newTransactions: Omit<Transaction, "id" | "dateCreated">[] = [];

      for (let i = hi + 1; i < rows.length; i++) {
        const r = rows[i];
        const date = dateIso(r[di] || "");
        const label = (r[li] || "").replace(/\s+/g, " ").trim();
        const out = amount(r[debit] || ""), incoming = amount(r[credit] || "");
        const value = out || incoming;
        if (!date || !label || !value) {
          skipped++;
          log.push(`Ligne ${i + 1}: ${JSON.stringify(r)}`);
          continue;
        }
        const key = `${date}|${label}|${value.toFixed(2)}`;
        if (seen.has(key)) { skipped++; continue; }

        const guessed = guessCategory(label);
        const kind: Kind = incoming > 0 && guessed.kind === "expense" ? "income" : guessed.kind;

        newTransactions.push({
          date,
          label,
          amount: value,
          kind,
          category: guessed.category,
          tag: guessed.tag || undefined
        });
        seen.add(key);
        added++;
      }

      dispatch(addTransactions(newTransactions));
      dispatch(setNotice(`${added} opération(s) importée(s) ; ${skipped} ignorée(s).`));
      dispatch(setCsvLog(log));
    } catch (err) {
      dispatch(setNotice("Import impossible : " + (err as Error).message));
    }
  }

  return (
    <>
      <Header month={month} setMonth={(m) => dispatch(setMonth(m))} />
      <main>
        <Toolbar
          onAdd={() => setShowDialog(true)}
          onCsvImport={handleCsvImport}
          onRecategorize={handleRecategorize}
        />
        <p id="notice" role="status">{notice}</p>
        <SummaryCards transactions={monthTransactions} />
        <section className="panel chart-section">
          <p className="eyebrow">CE MOIS-CI</p>
          <h2>Répartition des dépenses</h2>
          <div className="charts-container">
            <PieChart transactions={monthTransactions} onSliceClick={handleSliceClick} />
            {selectedCategory && (
              <SubChart
                transactions={monthTransactions}
                category={selectedCategory}
                onClose={() => dispatch(setSelectedCategory(null))}
              />
            )}
          </div>
          <p className="hint">Cliquez sur une catégorie pour voir le détail. Revenus, transferts internes et épargne ne sont pas inclus.</p>
        </section>
        <BudgetPanels
          transactions={monthTransactions}
          categories={categories}
          onMoveToCategory={handleMoveToCategory}
        />
        <OperationsTable
          transactions={monthTransactions}
          categories={categories}
          onDelete={handleDelete}
          onRetag={handleRetag}
        />
        {csvLog.length > 0 && (
          <section className="panel">
            <h3>Import CSV — lignes ignorées</h3>
            <ul className="csv-log">{csvLog.map((msg, i) => <li key={i}>{msg}</li>)}</ul>
          </section>
        )}
        <DialogAdd show={showDialog} onClose={() => setShowDialog(false)} onSubmit={handleAddOperation} categories={categories} />
      </main>
    </>
  );
}

const root = ReactDOM.createRoot(document.getElementById("app")!);
root.render(
  <Provider store={store}>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </Provider>
);

