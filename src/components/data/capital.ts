import { monthlyBurn } from "@/src/lib/runway";
import { releaseInvoice } from "@/src/lib/invoice";
import { useSyncExternalStore } from "react";
import type { LedgerData, Transaction, TransactionPreset } from "./schema";

export const mirageEnabled =
  __DEV__ && process.env.EXPO_PUBLIC_MIRAGE === "true";
export const scenarios = ["Populated", "Empty", "Loading", "Error"] as const;
export type Scenario = (typeof scenarios)[number];

const empty: LedgerData = {
  dailyCapitalCents: [],
  transactions: [],
  subscriptions: [],
  presets: [],
};
const seed: LedgerData = mirageEnabled
  ? (require("./mirage.json") as typeof import("./mirage.json"))
  : empty;
let populated = seed;
let current: { scenario: Scenario; data: LedgerData } = {
  scenario: mirageEnabled ? "Populated" : "Empty",
  data: seed,
};
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useCapital() {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => current,
  );
}

export function showScenario(scenario: Scenario) {
  if (!mirageEnabled) return;
  current = { scenario, data: scenario === "Populated" ? populated : empty };
  listeners.forEach((notify) => notify());
}

export function resetCapital() {
  releaseRecordedInvoices();
  populated = seed;
  showScenario("Populated");
}

export function canEditCapital(scenario: Scenario) {
  return mirageEnabled && (scenario === "Populated" || scenario === "Empty");
}

function releaseRecordedInvoices() {
  for (const transaction of populated.transactions) {
    if (transaction.invoice) releaseInvoice(transaction.invoice);
  }
}

function commit(data: LedgerData) {
  if (current.scenario === "Empty") releaseRecordedInvoices();
  populated = data;
  showScenario("Populated");
}

function withBalance(cents: number): LedgerData {
  return {
    ...current.data,
    dailyCapitalCents: [...current.data.dailyCapitalCents.slice(0, -1), cents],
  };
}

export function setCapital(cents: number) {
  if (canEditCapital(current.scenario) && Number.isSafeInteger(cents))
    commit(withBalance(cents));
}

let nextId = 1;
export function recordTransaction(entry: Omit<Transaction, "id" | "date">) {
  const balance =
    (current.data.dailyCapitalCents.at(-1) ?? 0) + entry.amountCents;
  if (
    !canEditCapital(current.scenario) ||
    !entry.name.trim() ||
    !entry.amountCents ||
    !Number.isSafeInteger(entry.amountCents) ||
    !Number.isSafeInteger(balance)
  )
    return false;
  const now = new Date();
  const date = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
  const clientName =
    entry.amountCents > 0 ? entry.clientName?.trim() || undefined : undefined;
  commit({
    ...withBalance(balance),
    transactions: [
      {
        ...entry,
        date,
        clientName,
        name: entry.name.trim(),
        id: `entry-${nextId++}`,
      },
      ...current.data.transactions,
    ],
  });
  return true;
}

export function savePreset(preset: Omit<TransactionPreset, "id">, id?: string) {
  if (
    !canEditCapital(current.scenario) ||
    !preset.name.trim() ||
    (preset.amountCents !== null &&
      (!Number.isSafeInteger(preset.amountCents) || preset.amountCents <= 0))
  )
    return false;
  const saved = {
    ...preset,
    name: preset.name.trim(),
    id: id ?? `preset-${nextId++}`,
  };
  const presets = id
    ? current.data.presets.map((item) => (item.id === id ? saved : item))
    : [...current.data.presets, saved];
  commit({ ...current.data, presets });
  return true;
}

export function removePreset(id: string) {
  if (canEditCapital(current.scenario))
    commit({
      ...current.data,
      presets: current.data.presets.filter((item) => item.id !== id),
    });
}

export function addSubscription(name: string, monthlyCents: number) {
  const { data, scenario } = current;
  if (
    !canEditCapital(scenario) ||
    !name.trim() ||
    monthlyCents <= 0 ||
    !Number.isSafeInteger(monthlyCents) ||
    !Number.isSafeInteger(monthlyBurn(data.subscriptions) + monthlyCents)
  )
    return false;
  const item = {
    id: `sub-${nextId++}`,
    name: name.trim(),
    monthlyCents,
    createdAt: Date.now(),
  };
  const subscriptions = [...data.subscriptions, item].sort(
    (a, b) => a.createdAt - b.createdAt || a.id.localeCompare(b.id),
  );
  commit({ ...data, subscriptions });
  return true;
}

export function removeSubscription(id: string) {
  if (!canEditCapital(current.scenario)) return;
  const { data } = current;
  commit({
    ...data,
    subscriptions: data.subscriptions.filter((item) => item.id !== id),
  });
}
