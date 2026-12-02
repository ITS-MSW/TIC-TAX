import type { SubscriptionTaxRate } from "@/src/components/data/schema";
export type PurchaseItem = {
  id: number;
  key?: string;
  name: string;
  cents: number;
};

let assumedRate: SubscriptionTaxRate = 1;
export const getAssumedRate = () => assumedRate;
export function setAssumedRate(rate: SubscriptionTaxRate) {
  assumedRate = rate;
  listeners.forEach((notify) => notify());
}
export function invoiceNeeded(
  total: number,
  rate: SubscriptionTaxRate = assumedRate,
) {
  if (!Number.isSafeInteger(total) || total < 0) return NaN;
  const denominator = BigInt(100 - rate);
  const cents = Number(
    (BigInt(total) * BigInt(100) + denominator - BigInt(1)) / denominator,
  );
  return Number.isSafeInteger(cents) ? cents : NaN;
}

let items: PurchaseItem[] = [];
let nextId = 1;
const listeners = new Set<() => void>();
export const getDraft = () => items;

export function subscribeDraft(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function update(next: PurchaseItem[]) {
  items = next;
  listeners.forEach((notify) => notify());
}

export function addItem(name: string, cents: number, key?: string) {
  update([...items, { id: nextId++, key, name, cents }]);
}

export function removeItem(id: number) {
  update(items.filter((item) => item.id !== id));
}

export function executeDraft(
  draft: PurchaseItem[],
  record: (item: PurchaseItem) => boolean,
) {
  if (draft !== items || !draft.length) return;
  const failed = draft.findIndex((item) => !record(item));
  if (failed < 0) assumedRate = 1;
  update(failed < 0 ? [] : draft.slice(failed));
  return { failedItem: draft[failed] };
}
