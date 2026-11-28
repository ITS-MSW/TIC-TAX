export type Invoice = { name: string; uri: string; mimeType: string };

export type Transaction = {
  id: string;
  name: string;
  icon: string;
  amountCents: number;
  date?: string;
  clientName?: string;
  invoice?: Invoice;
};

export type TransactionPreset = Pick<Transaction, "id" | "name" | "icon"> & {
  amountCents: number | null;
  isInflow: boolean;
};

export type HomeData = {
  /** Daily closes, oldest first. The last entry is today's capital in MAD cents. */
  dailyCapitalCents: readonly number[];
  /** Most recent first. Inflows are positive and outflows are negative. */
  transactions: readonly Transaction[];
  presets: readonly TransactionPreset[];
};
