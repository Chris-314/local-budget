export type Kind = "income" | "expense" | "exceptional" | "transfer";

export interface Transaction {
  id: string;
  date: string;        // ISO date YYYY-MM-DD
  dateCreated: string; // ISO timestamp when imported/created
  label: string;       // Original bank label
  amount: number;
  kind: Kind;
  category: string;
  tag?: string;        // Display tag (e.g., "Amazon", "Restaurant")
}

export interface TransactionsState {
  items: Transaction[];
  selectedMonth: string; // YYYY-MM format
  notice: string;
  csvLog: string[];
  selectedCategory: string | null;
}
