import { subscriptionCharge } from "@/src/lib/runway";
import type { LedgerData, Subscription, Transaction } from "./schema";

export function localDay(date: Date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

export function validBillingDay(day: number) {
  return Number.isInteger(day) && day >= 1 && day <= 31;
}

function dueDate(month: string, day: number, offset = 0) {
  const year = Number(month.slice(0, 4));
  const index = Number(month.slice(5, 7)) - 1 + offset;
  const last = new Date(year, index + 1, 0, 12).getDate();
  return localDay(new Date(year, index, Math.min(day, last), 12));
}

const paymentId = (id: string, date: string) =>
  `sub-payment/${id}/${date.slice(0, 7)}`;

export function subscriptionSchedule(
  id: string,
  day: number,
  today: string,
  transactions: readonly Transaction[],
) {
  const due = dueDate(today, day);
  const alreadyPosted = transactions.some(
    (item) => item.id === paymentId(id, today),
  );
  return {
    day,
    nextDate: due < today || alreadyPosted ? dueDate(today, day, 1) : due,
  };
}

// ISO date-only strings are UTC midnights, so DST cannot shorten a calendar day here.
function daysBetween(start: string, end: string) {
  return (Date.parse(end) - Date.parse(start)) / 86400000;
}

export function settleSubscriptions(
  data: LedgerData,
  previousDay: string,
  today: string,
): LedgerData {
  const elapsed = Math.min(30, Math.max(0, daysBetween(previousDay, today)));
  const history = data.dailyCapitalCents;
  const last = history.at(-1);
  const carried =
    elapsed && last !== undefined
      ? [...history, ...Array<number>(elapsed).fill(last)].slice(-30)
      : history;
  if (
    !data.subscriptions.some(
      (item) => item.schedule && item.schedule.nextDate <= today,
    )
  )
    return carried === history ? data : { ...data, dailyCapitalCents: carried };

  const recordedIds = new Set(data.transactions.map((item) => item.id));
  const payments: (Transaction & { date: string })[] = [];
  const subscriptions = data.subscriptions.map((item): Subscription => {
    const schedule = item.schedule;
    if (!schedule || schedule.nextDate > today) return item;
    const { totalCents, taxCents } = subscriptionCharge(item);
    let date = schedule.nextDate;
    while (date <= today) {
      const id = paymentId(item.id, date);
      if (!recordedIds.has(id))
        payments.push({
          id,
          date,
          name: item.name,
          icon: item.name,
          amountCents: -totalCents,
          tax:
            item.taxRate === undefined
              ? undefined
              : { rate: item.taxRate, cents: taxCents },
        });
      date = dueDate(date, schedule.day, 1);
    }
    return { ...item, schedule: { ...schedule, nextDate: date } };
  });

  if (!payments.length)
    return { ...data, subscriptions, dailyCapitalCents: carried };

  // Apply a missed payment to its closing balance and each later close.
  const balances = carried.length
    ? [...carried]
    : Array<number>(
        Math.min(
          30,
          1 + Math.max(...payments.map((p) => daysBetween(p.date, today))),
        ),
      ).fill(0);
  for (const payment of payments) {
    const start = Math.max(
      0,
      balances.length - 1 - daysBetween(payment.date, today),
    );
    for (let i = start; i < balances.length; i++) {
      balances[i] += payment.amountCents;
      if (!Number.isSafeInteger(balances[i])) return data;
    }
  }
  const transactions = [...payments, ...data.transactions].sort((a, b) =>
    (b.date ?? "").localeCompare(a.date ?? ""),
  );
  return { ...data, subscriptions, transactions, dailyCapitalCents: balances };
}
