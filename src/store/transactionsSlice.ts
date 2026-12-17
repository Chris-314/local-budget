import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { Transaction, TransactionsState, Kind } from "./types";
import { guessCategory } from "../usecases/guessCategory";

const KEY = "budget-local-v2";

function loadFromStorage(): Transaction[] {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(value) ? value.map(t => ({
      ...t,
      dateCreated: t.dateCreated || t.date // Migrate old data
    })) : [];
  } catch { return []; }
}

function saveToStorage(transactions: Transaction[]) {
  localStorage.setItem(KEY, JSON.stringify(transactions));
}

function getCurrentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

const initialState: TransactionsState = {
  items: loadFromStorage(),
  selectedMonth: getCurrentMonth(),
  notice: "",
  csvLog: [],
  selectedCategory: null,
};

export const transactionsSlice = createSlice({
  name: "transactions",
  initialState,
  reducers: {
    addTransaction: (state, action: PayloadAction<Omit<Transaction, "id" | "dateCreated">>) => {
      const newTransaction: Transaction = {
        ...action.payload,
        id: crypto.randomUUID(),
        dateCreated: new Date().toISOString(),
      };
      state.items.push(newTransaction);
      saveToStorage(state.items);
    },

    addTransactions: (state, action: PayloadAction<Omit<Transaction, "id" | "dateCreated">[]>) => {
      const now = new Date().toISOString();
      const newTransactions = action.payload.map(t => ({
        ...t,
        id: crypto.randomUUID(),
        dateCreated: now,
      }));
      state.items.push(...newTransactions);
      saveToStorage(state.items);
    },

    deleteTransaction: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter(t => t.id !== action.payload);
      saveToStorage(state.items);
    },

    updateTransaction: (state, action: PayloadAction<{ id: string; changes: Partial<Transaction> }>) => {
      const index = state.items.findIndex(t => t.id === action.payload.id);
      if (index !== -1) {
        state.items[index] = { ...state.items[index], ...action.payload.changes };
        saveToStorage(state.items);
      }
    },

    moveToCategory: (state, action: PayloadAction<{ id: string; category: string }>) => {
      const index = state.items.findIndex(t => t.id === action.payload.id);
      if (index !== -1) {
        state.items[index].category = action.payload.category;
        saveToStorage(state.items);
        state.notice = `Opération déplacée vers "${action.payload.category}"`;
      }
    },

    retag: (state, action: PayloadAction<{ id: string; category: string; tag: string }>) => {
      const index = state.items.findIndex(t => t.id === action.payload.id);
      if (index !== -1) {
        state.items[index].category = action.payload.category;
        state.items[index].tag = action.payload.tag || undefined;
        saveToStorage(state.items);
        state.notice = `Opération reclassée dans "${action.payload.category}"${action.payload.tag ? ` (${action.payload.tag})` : ""}`;
      }
    },

    recategorizeAll: (state) => {
      let count = 0;
      state.items = state.items.map(t => {
        const guessed = guessCategory(t.label);
        if (guessed.category !== t.category || guessed.tag !== t.tag) {
          count++;
          // Determine kind based on original amount sign or guessed kind
          const kind: Kind = t.kind === "income" ? "income" : guessed.kind;
          return { ...t, category: guessed.category, tag: guessed.tag || undefined, kind };
        }
        return t;
      });
      saveToStorage(state.items);
      state.notice = `${count} opération(s) recatégorisée(s) selon les nouvelles règles.`;
    },

    setMonth: (state, action: PayloadAction<string>) => {
      state.selectedMonth = action.payload;
    },

    setNotice: (state, action: PayloadAction<string>) => {
      state.notice = action.payload;
    },

    setCsvLog: (state, action: PayloadAction<string[]>) => {
      state.csvLog = action.payload;
    },

    setSelectedCategory: (state, action: PayloadAction<string | null>) => {
      state.selectedCategory = action.payload;
    },

    clearAll: (state) => {
      state.items = [];
      saveToStorage(state.items);
      state.notice = "Toutes les opérations ont été supprimées.";
    },
  },
});

export const {
  addTransaction,
  addTransactions,
  deleteTransaction,
  updateTransaction,
  moveToCategory,
  retag,
  recategorizeAll,
  setMonth,
  setNotice,
  setCsvLog,
  setSelectedCategory,
  clearAll,
} = transactionsSlice.actions;

export default transactionsSlice.reducer;
