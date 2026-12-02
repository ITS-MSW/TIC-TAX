import type { Transaction } from "@/src/components/data/schema";

export type DateRange = { start: number; end: number };
export type SpendingGroup = {
  key:string;
  name: string;
  items: Transaction[];
  cents: number;
};

export const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const dayMs = 86_400_000;
export const dateAt = (day: number) => new Date(day * dayMs);
export const dayOf = (iso: string) => Date.parse(iso) / dayMs;
export const monthStart = (day: number, offset = 0) => {
  const date = dateAt(day);
  return (
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + offset, 1) / dayMs
  );
};
export const mondayOf = (day: number) =>
  day - ((dateAt(day).getUTCDay() + 6) % 7);

export function dayFormatter(options: Intl.DateTimeFormatOptions) {
  const format = new Intl.DateTimeFormat("en", { ...options, timeZone: "UTC" });
  return (day: number) => format.format(day * dayMs);
}
export const dayLabel = dayFormatter({
  month: "short",
  day: "numeric",
  year: "numeric",
});

export function spendingInRange(
  transactions: readonly Transaction[],
  range: DateRange,
) {
  const daily = new Map<number, number>();
  const groups = new Map<string, SpendingGroup>();
  let total = 0;
  let peak = 0;
  for (const item of transactions) {
    if (item.reversed || !item.date || item.amountCents >= 0) continue;
    const day = dayOf(item.date);
    if (!Number.isInteger(day) || day < range.start || day > range.end)
      continue;
    const cents = -item.amountCents;
    const dayTotal = (daily.get(day) ?? 0) + cents;
    daily.set(day, dayTotal);
    peak = Math.max(peak, dayTotal);
    total += cents;
    const name = item.name.trim();
    const key = item.paymentQuarter ? "tax-payment" : "merchant/"+name.toLowerCase();
    const group = groups.get(key) ?? { key, name:item.paymentQuarter ? "Taxes" : name, items: [], cents: 0 };
    group.cents += cents;
    group.items.push(item);
    groups.set(key, group);
  }
  return {
    daily,
    peak,
    total,
    groups: [...groups.values()].sort(
      (a, b) => b.cents - a.cents || a.name.localeCompare(b.name),
    ),
  };
}
