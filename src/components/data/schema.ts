export const subscriptionTaxRates = [1, 5, 10, 20] as const;
export type SubscriptionTaxRate = (typeof subscriptionTaxRates)[number];
export const defaultSubscriptionTaxRate: SubscriptionTaxRate = 20;

export type Invoice = { name: string; uri: string; mimeType: string };

export type Transaction = {
  id: string;
  name: string;
  icon: string;
  amountCents: number;
  date?: string;
  category?: "Sandbox";
  assessment?: { bps: number; cents: number };
  paymentQuarter?: string;
  service?: { id: string; baseCents: number };
  reversed?: { id: string; date: string; recordedAt: string };
  clientName?: string;
  invoice?: Invoice;
  tax?: { rate: SubscriptionTaxRate; cents: number };
};

export type TransactionPreset = Pick<Transaction, "id" | "name" | "icon"> & {
  amountCents: number | null;
  isInflow: boolean;
};

export type Subscription = {
  id: string;
  name: string;
  monthlyCents: number;
  taxRate?: SubscriptionTaxRate;
  createdAt: number;
  schedule?: { day: number; nextDate: string };
};

export type Goal = {
  id: string;
  name: string;
  targetCents: number;
  allocatedCents: number;
  deadline?: string;
};

export type LedgerData = {
  goals: readonly Goal[];
  /** Daily closes, oldest first. The last entry is today's capital in MAD cents. */
  dailyCapitalCents: readonly number[];
  /** Most recent first. Inflows are positive and outflows are negative. */
  transactions: readonly Transaction[];
  subscriptions: readonly Subscription[];
  presets: readonly TransactionPreset[];
};
