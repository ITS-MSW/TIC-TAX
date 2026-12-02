import type { PurchaseItem } from "./PurchaseReceipt";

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

export function addItem(name: string, cents: number) {
  update([...items, { id: nextId++, name, cents }]);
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
  update(failed < 0 ? [] : draft.slice(failed));
  return { failedItem: draft[failed] };
}
