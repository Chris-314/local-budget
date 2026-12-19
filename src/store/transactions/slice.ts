import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Transaction } from "../../models/transaction";
import { initialTransactionsState, TransactionsState } from "./state";
import type { LabelRule } from "../../label-rules";
import type { CategorySetting, KindSetting } from "../../models/settings";
import { DEFAULT_CATEGORY_SETTINGS, DEFAULT_KIND_SETTINGS, UNCATEGORIZED } from "../../models/settings";
import type { Category } from "../../models/transaction";

export interface BudgetBackup {
    transactions: Transaction[];
    rules: LabelRule[];
    kinds: KindSetting[];
    categories: CategorySetting[];
    language?: "fr" | "en";
}

const initialState: TransactionsState = initialTransactionsState;

export const transactionsSlice = createSlice({
    name: "transactions",
    initialState,
    reducers: {
        addTransaction: (state, action: PayloadAction<Transaction>) => {
            if (!state.items.some(t => t.id === action.payload.id)) {
                state.items.push(action.payload);
            }
        },
        addTransactions: (state, action: PayloadAction<Transaction[]>) => {
            action.payload.forEach(transaction => {
                if (!state.items.some(t => t.id === transaction.id)) {
                    state.items.push(transaction);
                }
            });
        },
        setTransactions: (state, action: PayloadAction<Transaction[]>) => {
            state.items = action.payload;
        },
        deleteTransaction: (state, action: PayloadAction<string>) => {
            state.items = state.items.filter(t => t.id !== action.payload);
        },
        recategorizeTransaction: (state, action: PayloadAction<Pick<Transaction, "id"> & Partial<Pick<Transaction, "category" | "tag" | "kind">>>) => {
            const index = state.items.findIndex(t => t.id === action.payload.id);
            if (index !== -1) {
                state.items[index] = { ...state.items[index], ...action.payload, manualCategory: action.payload.category !== undefined || action.payload.tag !== undefined };
            }
        },
        updateTransaction: (state, action: PayloadAction<Pick<Transaction, "id"> & Partial<Omit<Transaction, "id">>>) => {
            const index = state.items.findIndex(t => t.id === action.payload.id);
            if (index !== -1) state.items[index] = { ...state.items[index], ...action.payload };
        },
        moveToCategory: (state, action: PayloadAction<{ id: string; category: Category }>) => {
            const index = state.items.findIndex(t => t.id === action.payload.id);
            if (index !== -1) {
                state.items[index] = { ...state.items[index], category: action.payload.category };
            }
        },
        setDate: (state, action: PayloadAction<{ month: number, year: number }>) => {
            state.selectedDate = { month: action.payload.month, year: action.payload.year };
        },
        clearAll: (state) => {
            state.items = [];
        },
        resetBudget: (state) => {
            state.items = [];
            state.kinds = DEFAULT_KIND_SETTINGS.map(setting => ({ ...setting }));
            state.categories = DEFAULT_CATEGORY_SETTINGS.map(setting => ({ ...setting }));
            state.labelRules = [];
            state.selectedCategory = null;
            state.dashboardOrder = undefined;
        },
        setSelectedCategory: (state, action: PayloadAction<Category | null>) => {
            state.selectedCategory = action.payload;
        },
        setKinds: (state, action: PayloadAction<KindSetting[]>) => {
            state.kinds = action.payload;
        },
        setCategories: (state, action: PayloadAction<CategorySetting[]>) => {
            state.categories = action.payload;
        },
        setLabelRules: (state, action: PayloadAction<LabelRule[]>) => {
            state.labelRules = action.payload;
        },
        setDashboardKindOrder: (state, action: PayloadAction<string[]>) => {
            state.dashboardOrder = { ...state.dashboardOrder, kinds: action.payload, categories: state.dashboardOrder?.categories ?? [] };
        },
        setDashboardCategoryOrder: (state, action: PayloadAction<string[]>) => {
            state.dashboardOrder = { ...state.dashboardOrder, categories: action.payload, kinds: state.dashboardOrder?.kinds ?? [] };
        },
        replaceBudgetBackup: (state, action: PayloadAction<BudgetBackup>) => {
            state.items = action.payload.transactions;
            state.labelRules = action.payload.rules;
            state.kinds = action.payload.kinds;
            state.categories = action.payload.categories;
        },
    }
});

export const {
    addTransaction,
    addTransactions,
    setTransactions,
    deleteTransaction,
    updateTransaction,
    moveToCategory,
    setDate,
    clearAll,
    resetBudget,
    setSelectedCategory,
    setKinds,
    setCategories,
    setLabelRules,
    setDashboardKindOrder,
    setDashboardCategoryOrder,
    replaceBudgetBackup,
} = transactionsSlice.actions;

export default transactionsSlice.reducer;
