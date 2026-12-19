export type Kind = string;
export type Category = string;

export interface Transaction {
  id: string;
  date: number;
  dateCreated: number;
  bankLabel: string;
  amount: number;
  category: Category | null;
  tag: string | null;        // Display tag (e.g., "Amazon", "Restaurant")
  kind: Kind;
  manualCategory?: boolean; // Indicates if the category was manually set by the user
}
