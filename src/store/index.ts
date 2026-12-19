import { configureStore } from "@reduxjs/toolkit";
import transactionsReducer from "./transactions/slice";
import { saveToStorage } from "../utils/local-storage";

export const store = configureStore({
  reducer: {
    transactions: transactionsReducer,
  },
});

export function persistBudgetState(): void {
  if (typeof localStorage === "undefined") return;
  try {
    saveToStorage("budget-state-v1", store.getState().transactions);
  } catch (error) {
    console.error("Could not save budget state to local storage.", error);
  }
}

if (typeof localStorage !== "undefined") {
  const persistState = () => {
    persistBudgetState();
  };
  persistState();
  store.subscribe(persistState);
}

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
