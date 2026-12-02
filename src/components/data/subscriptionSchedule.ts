import type { Transaction } from "./schema";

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

export function dueDate(month: string, day: number, offset = 0) {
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
