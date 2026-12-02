import type { LedgerData, SubscriptionTaxRate, Transaction } from "../schema";
import { subscriptionTaxRates } from "../schema";
import { checked } from "./money";

export function assessment(gross: number, rate: SubscriptionTaxRate) {
  if (checked(gross) <= 0 || !subscriptionTaxRates.includes(rate))
    throw Error("Choose a valid inflow amount and rate.");
  const bps = rate * 100;
  return { bps, cents: Number((BigInt(gross) * BigInt(bps)) / BigInt(10000)) };
}

export function quarterOf(date: string) {
  return date.slice(0, 4) + " Q" + Math.ceil(Number(date.slice(5, 7)) / 3);
}

export function payMonth(quarter: string) {
  const year = Number(quarter.slice(0, 4)),
    q = Number(quarter.slice(-1));
  return q === 4
    ? year + 1 + "-01"
    : year + "-" + String(3 * q + 1).padStart(2, "0");
}

export type Quarter = {
  id: string;
  assessed: number;
  paid: number;
  outstanding: number;
  excess: number;
  rows: Transaction[];
};

export function quarters(transactions: readonly Transaction[]) {
  const groups = new Map<string, Quarter>();
  for (const row of transactions) {
    const id =
      row.paymentQuarter ??
      (row.assessment && row.date ? quarterOf(row.date) : undefined);
    if (!id) continue;
    const q = groups.get(id) ?? {
      id,
      assessed: 0,
      paid: 0,
      outstanding: 0,
      excess: 0,
      rows: [],
    };
    q.rows.push(row);
    if (!row.reversed) {
      if (row.assessment)
        q.assessed = checked(q.assessed + row.assessment.cents);
      else q.paid = checked(q.paid - row.amountCents);
    }
    q.outstanding = Math.max(q.assessed - q.paid, 0);
    q.excess = Math.max(q.paid - q.assessed, 0);
    groups.set(id, q);
  }
  return [...groups.values()].sort((a, b) => a.id.localeCompare(b.id));
}

export function quarterStatus(q: Quarter, today: string) {
  if (!q.outstanding) return q.excess ? "Paid in excess" : "Settled";
  const month = today.slice(0, 7),
    due = payMonth(q.id);
  return month < due
    ? "Accruing"
    : month === due
      ? "Due this month"
      : "Overdue";
}

export function reserved(data: LedgerData) {
  return quarters(data.transactions).reduce(
    (sum, q) => checked(sum + q.outstanding),
    0,
  );
}

export function spendable(data: LedgerData) {
  const cash = data.dailyCapitalCents.at(-1);
  return cash === undefined ? undefined : checked(cash - reserved(data));
}
