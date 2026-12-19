import React from "react";
import ReactDOM from "react-dom/client";
import { DndContext, DragOverlay, PointerSensor, pointerWithin, useSensor, useSensors } from "@dnd-kit/core";
import { SortableContext, rectSortingStrategy } from "@dnd-kit/sortable";
import { Provider } from "react-redux";
import "./style.css";

import { store } from "./store";
import { useAppDispatch, useAppSelector } from "./store/hooks";
import {
  setDate,
  setSelectedCategory,
  setKinds,
  setCategories,
  setLabelRules,
  setDashboardKindOrder,
  setDashboardCategoryOrder,
} from "./store/transactions/slice";
import {
  selectMonthTransactions,
  selectSelectedDate,
  selectSubchartCategory,
  selectCategories,
  selectTransactions,
  selectKinds,
  selectConfiguredCategories,
  selectLabelRules,
  selectExportData,
  selectTags,
  selectDashboardKinds,
  selectDashboardCategories,
} from "./store/selectors";
import type { Transaction, Kind, Category } from "./models/transaction";

// Re-export types for components
export type { Transaction, Kind, Category } from "./models/transaction";


import { Header } from "./components/Header";
import { Toolbar } from "./components/Toolbar";
import { DialogAdd } from "./components/DialogAdd";
import { SummaryCards, SummaryCardDragPreview } from "./components/SummaryCards";
import { PieChart } from "./components/PieChart";
import { BudgetPanels, BudgetPanelDragPreview } from "./components/BudgetPanels";
import { OperationsTable } from "./components/OperationsTable";
import { ThemeProvider } from "./theme";
import { SubChart } from "./components/SubChart";
import { SettingsPanel } from "./components/SettingsPanel";
import "./App.css";
import { useBudgetActions } from "./hooks/useBudgetActions";
import { createTransactionDragId, getTransactionId, getTransactionTagDrop } from "./usecases/transaction-dnd";
import { createDashboardKindId, createDashboardCategoryId, getDashboardKindValue, getDashboardCategoryValue } from "./usecases/dashboard-dnd";
import { TransactionDetail } from "./components/TransactionDetail";
import { ConfirmationProvider } from "./components/ConfirmDialog";
import { LanguageProvider } from "./i18n";
import { sumTransactions } from "./usecases/sum-transaction";
import { groupTransactionsByCategory } from "./usecases/group-transactions";
import { useLanguage } from "./i18n";

function App() {
  const dispatch = useAppDispatch();
  const transactions = useAppSelector(selectTransactions);
  const subchartCategory = useAppSelector(selectSubchartCategory);
  const monthTransactions = useAppSelector(selectMonthTransactions);
  const { month, year } = useAppSelector(selectSelectedDate);
  const categoryValues = useAppSelector(selectCategories);
  const kindSettings = useAppSelector(selectKinds);
  const dashboardKinds = useAppSelector(selectDashboardKinds);
  const configuredCategories = useAppSelector(selectConfiguredCategories);
  const dashboardCategories = useAppSelector(selectDashboardCategories);
  const kindColors = React.useMemo(() => new Map(kindSettings.map(kind => [kind.value, kind.color])), [kindSettings]);
  const categories = React.useMemo(() => categoryValues.map(value => configuredCategories.find(category => category.value === value) ?? { value, label: value, color: "#9ba4b5" }), [categoryValues, configuredCategories]);
  const rules = useAppSelector(selectLabelRules);
  const exportData = useAppSelector(selectExportData);
  const tags = useAppSelector(selectTags);
  const { t } = useLanguage();

  const [showDialog, setShowDialog] = React.useState(false);
  const [showSettings, setShowSettings] = React.useState(false);
  const actions = useBudgetActions({ transactions, rules, exportData });
  const [activeTransactionId, setActiveTransactionId] = React.useState<string | null>(null);
  const [activeDashboardId, setActiveDashboardId] = React.useState<string | null>(null);
  const dashboardSensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));
  const handleTransactionDragEnd = React.useCallback((event: { active: { id: string | number }; over: { id: string | number } | null }) => {
    const transactionId = getTransactionId(event.active.id);
    const target = event.over ? getTransactionTagDrop(event.over.id) : null;
    if (transactionId && target) actions.moveToCategory(transactionId, target.category, target.tag);
  }, [actions]);
  const handleDashboardDragEnd = React.useCallback((event: { active: { id: string | number }; over: { id: string | number } | null }) => {
    if (!event.over || String(event.active.id) === String(event.over.id)) return;
    const activeKind = getDashboardKindValue(event.active.id);
    const overKind = getDashboardKindValue(event.over.id);
    if (activeKind && overKind) {
      const order = dashboardKinds.map(kind => kind.value);
      const from = order.indexOf(activeKind);
      const to = order.indexOf(overKind);
      if (from >= 0 && to >= 0) { const [item] = order.splice(from, 1); order.splice(to, 0, item); dispatch(setDashboardKindOrder(order)); }
      return;
    }
    const activeCategory = getDashboardCategoryValue(event.active.id);
    const overCategory = getDashboardCategoryValue(event.over.id);
    if (activeCategory && overCategory) {
      const order = dashboardCategories.map(category => category.value);
      const from = order.indexOf(activeCategory);
      const to = order.indexOf(overCategory);
      if (from >= 0 && to >= 0) { const [item] = order.splice(from, 1); order.splice(to, 0, item); dispatch(setDashboardCategoryOrder(order)); }
    }
  }, [dashboardCategories, dashboardKinds, dispatch]);
  const handleDragStart = React.useCallback((event: { active: { id: string | number } }) => {
    const id = String(event.active.id);
    setActiveTransactionId(getTransactionId(id));
    setActiveDashboardId(getDashboardKindValue(id) !== null || getDashboardCategoryValue(id) !== null ? id : null);
  }, []);
  const handleDragEnd = React.useCallback((event: { active: { id: string | number }; over: { id: string | number } | null }) => {
    if (getTransactionId(event.active.id)) handleTransactionDragEnd(event);
    else handleDashboardDragEnd(event);
    setActiveTransactionId(null);
    setActiveDashboardId(null);
  }, [handleDashboardDragEnd, handleTransactionDragEnd]);

  const handleSliceClick = React.useCallback((category: Category) => {
    dispatch(setSelectedCategory(subchartCategory === category ? null : category));
  }, [dispatch, subchartCategory]);

  const handleDateChange = React.useCallback((newDate: Date) => {
    dispatch(setDate({ month: newDate.getMonth(), year: newDate.getFullYear() }));
  }, [dispatch]);

  return (
    <>
      <Header month={month} year={year} setDate={handleDateChange} onSettings={() => setShowSettings(true)} />
      <main>
        {showSettings ? <>
          <SettingsPanel kinds={kindSettings} categories={configuredCategories} rules={rules} transactions={transactions} onBack={() => setShowSettings(false)} onSave={({ kinds, categories, rules }) => {
            dispatch(setKinds(kinds));
            dispatch(setCategories(categories));
            dispatch(setLabelRules(rules));
            actions.setNotice("Paramètres enregistrés.");
            setShowSettings(false);
          }} />
        </> : <>
        <Toolbar
          onAdd={() => setShowDialog(true)}
          onFileImport={actions.importFile}
          onRecategorize={actions.recategorize}
          onExport={actions.exportBackup}
          importIssueCount={actions.importIssues.length}
          onDownloadImportIssues={actions.downloadImportIssues}
        />
        <p id="notice" role="status">{actions.notice}</p>
        <DndContext sensors={dashboardSensors} collisionDetection={pointerWithin} onDragStart={handleDragStart} onDragCancel={() => setActiveTransactionId(null)} onDragEnd={handleDragEnd}>
        <div className="dashboard-layout">
          <SortableContext items={dashboardKinds.map(kind => createDashboardKindId(kind.value))} strategy={rectSortingStrategy}>
            <SummaryCards transactions={monthTransactions} kinds={dashboardKinds} />
          </SortableContext>
        <section className="panel chart-section">
          <p className="eyebrow">CE MOIS-CI</p>
          <h2>{t.charts.expenses}</h2>
          <div className="charts-container">
            <PieChart transactions={monthTransactions} categories={categories} onSliceClick={handleSliceClick} />
            {subchartCategory && (
              <SubChart
                transactions={monthTransactions}
                category={subchartCategory}
                categories={categories}
                onClose={() => dispatch(setSelectedCategory(null))}
              />
            )}
          </div>
          <p className="hint">{t.charts.hint}</p>
        </section>
          <SortableContext items={dashboardCategories.map(category => createDashboardCategoryId(category.value))} strategy={rectSortingStrategy}>
            <BudgetPanels transactions={monthTransactions} categories={dashboardCategories} kindColors={kindColors} />
          </SortableContext>
          <OperationsTable transactions={monthTransactions} kinds={kindSettings} kindColors={kindColors} categories={categories} tags={tags} onDelete={actions.deleteOperation} onRetag={actions.moveToCategory} />
          <DragOverlay dropAnimation={null}>
            {activeTransactionId && <TransactionDetail transaction={monthTransactions.find(transaction => transaction.id === activeTransactionId) ?? transactions.find(transaction => transaction.id === activeTransactionId)!} kindColors={kindColors} className="transaction-drag-overlay" />}
            {activeDashboardId && getDashboardKindValue(activeDashboardId) && (() => {
              const kind = dashboardKinds.find(item => item.value === getDashboardKindValue(activeDashboardId));
              if (!kind) return null;
              return <SummaryCardDragPreview kind={kind} label={kind.label} total={sumTransactions(monthTransactions, kind.value)} color={kind.color} />;
            })()}
            {activeDashboardId && getDashboardCategoryValue(activeDashboardId) && (() => {
              const category = dashboardCategories.find(item => item.value === getDashboardCategoryValue(activeDashboardId));
              const group = category ? groupTransactionsByCategory(monthTransactions, dashboardCategories).find(item => item.value === category.value) : null;
              if (!category || !group) return null;
              return <BudgetPanelDragPreview label={group.label} color={group.color} total={group.total} tags={group.tags} />;
            })()}
          </DragOverlay>
        </div>
        {/* {csvLog.length > 0 && (
          <section className="panel">
            <h3>Import CSV — lignes ignorées</h3>
            <ul className="csv-log">{csvLog.map((msg, i) => <li key={i}>{msg}</li>)}</ul>
          </section>
        )} */}
        <DialogAdd show={showDialog} onClose={() => setShowDialog(false)} onSubmit={event => { actions.addOperation(event); setShowDialog(false); }} categories={categories} kinds={kindSettings} tags={tags} />
        </DndContext>
        </>}
      </main>
    </>
  );
}

const root = ReactDOM.createRoot(document.getElementById("app")!);
root.render(
  <Provider store={store}>
    <ThemeProvider>
      <LanguageProvider>
        <ConfirmationProvider><App /></ConfirmationProvider>
      </LanguageProvider>
    </ThemeProvider>
  </Provider>
);

