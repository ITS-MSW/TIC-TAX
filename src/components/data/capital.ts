import { AppState } from "react-native";
import {
  localDay,
  settleSubscriptions,
  subscriptionSchedule,
  validBillingDay,
} from "./subscriptionSchedule";
import {
  defaultSubscriptionTaxRate,
  subscriptionTaxRates,
  type SubscriptionTaxRate,
  type Goal,
  type LedgerData,
  type Transaction,
  type TransactionPreset,
} from "./schema";
import { monthlyBurn, subscriptionCharge } from "@/src/lib/runway";
import { releaseInvoice } from "@/src/lib/invoice";
import { useSyncExternalStore } from "react";

export const mirageEnabled =
  __DEV__ && process.env.EXPO_PUBLIC_MIRAGE === "true";
export const scenarios = ["Populated", "Empty", "Loading", "Error"] as const;
export type Scenario = (typeof scenarios)[number];

const empty: LedgerData = {
  goals: [],
  dailyCapitalCents: [],
  transactions: [],
  subscriptions: [],
  presets: [],
};
function loadMirage(): LedgerData {
  const data = require("./mirage.json") as typeof import("./mirage.json");
  const subscriptions = data.subscriptions.map((item) => {
    const taxRate = subscriptionTaxRates.find((rate) => rate === item.taxRate);
    if (item.taxRate !== undefined && taxRate === undefined)
      throw new Error("Invalid Mirage subscription tax rate");
    return { ...item, taxRate };
  });
  return { ...data, subscriptions };
}
const seed = mirageEnabled ? loadMirage() : empty;
let populated = seed;
let closingDay = localDay(new Date());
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

function settleToday() {
  const today = localDay(new Date());
  const next = settleSubscriptions(populated, closingDay, today);
  if (today > closingDay) closingDay = today;
  const changed = next !== populated;
  populated = next;
  return changed;
}

function refreshLedger() {
  if (settleToday() && current.scenario === "Populated") {
    current = { ...current, data: populated };
    listeners.forEach((notify) => notify());
  }
}

export function startSubscriptionClock() {
  if (!mirageEnabled) return;
  let timer: ReturnType<typeof setTimeout>;
  function check() {
    clearTimeout(timer);
    refreshLedger();
    const now = new Date();
    const midnight = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + 1,
    );
    timer = setTimeout(check, midnight.getTime() - now.getTime());
  }
  check();
  const listener = AppState.addEventListener("change", (state) => {
    if (state === "active") check();
  });
  return () => {
    clearTimeout(timer);
    listener.remove();
  };
}

export function showScenario(scenario: Scenario) {
  if (!mirageEnabled) return;
  if (scenario === "Populated") settleToday();
  current = { scenario, data: scenario === "Populated" ? populated : empty };
  listeners.forEach((notify) => notify());
}

export function resetCapital() {
  releaseRecordedInvoices();
  populated = seed;
  closingDay = localDay(new Date());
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

let openingBalanceApplied = false;

export function applyOpeningBalance(cents: number) {
  if (mirageEnabled || openingBalanceApplied || !Number.isSafeInteger(cents)) return;
  openingBalanceApplied = true;
  populated = {
    ...populated,
    dailyCapitalCents: [...populated.dailyCapitalCents.slice(0, -1), cents],
  };
  current = { scenario: "Populated", data: populated };
  listeners.forEach((notify) => notify());
}

export function setCapital(cents: number) {
  refreshLedger();
  if (canEditCapital(current.scenario) && Number.isSafeInteger(cents))
    commit(withBalance(cents));
}

let nextId = 1;
export function recordTransaction(entry: Omit<Transaction, "id" | "date">) {
  refreshLedger();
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
  const date = localDay(new Date());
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

function validMonthlyPrice(cents: number) {
  return Number.isSafeInteger(cents) && cents > 0 && cents % 100 === 0;
}

export function addSubscription(
  name: string,
  monthlyCents: number,
  day?: number,
  taxRate: SubscriptionTaxRate = defaultSubscriptionTaxRate,
) {
  refreshLedger();
  const { data, scenario } = current;
  if (
    !canEditCapital(scenario) ||
    !name.trim() ||
    (day !== undefined && !validBillingDay(day)) ||
    !validMonthlyPrice(monthlyCents) ||
    !subscriptionTaxRates.includes(taxRate) ||
    !Number.isSafeInteger(
      monthlyBurn(data.subscriptions) +
        subscriptionCharge({ monthlyCents, taxRate }).totalCents,
    )
  )
    return false;
  const id = `sub-${nextId++}`;
  const now = new Date();
  const item = {
    id,
    schedule:
      day === undefined
        ? undefined
        : subscriptionSchedule(id, day, localDay(now), data.transactions),
    name: name.trim(),
    monthlyCents,
    taxRate,
    createdAt: now.getTime(),
  };
  const subscriptions = [...data.subscriptions, item].sort(
    (a, b) => a.createdAt - b.createdAt || a.id.localeCompare(b.id),
  );
  commit({ ...data, subscriptions });
  return true;
}

export function setSubscriptionBilling(
  id: string,
  monthlyCents: number,
  day: number | undefined,
  taxRate: SubscriptionTaxRate | undefined,
) {
  refreshLedger();
  if (
    !canEditCapital(current.scenario) ||
    (day !== undefined && !validBillingDay(day))
  )
    return false;
  const { data } = current;
  const item = data.subscriptions.find((sub) => sub.id === id);
  if (
    !item ||
    (monthlyCents !== item.monthlyCents && !validMonthlyPrice(monthlyCents)) ||
    (taxRate !== undefined && !subscriptionTaxRates.includes(taxRate))
  ) return false;
  if (
    !Number.isSafeInteger(
      monthlyBurn(data.subscriptions) -
        subscriptionCharge(item).totalCents +
        subscriptionCharge({ monthlyCents, taxRate }).totalCents,
    )
  )
    return false;
  let schedule = item.schedule;
  if (schedule?.day !== day) {
    schedule = day === undefined
      ? undefined
      : subscriptionSchedule(id, day, localDay(new Date()), data.transactions);
  } else if (item.monthlyCents === monthlyCents && item.taxRate === taxRate) {
    return true;
  }
  commit({
    ...data,
    subscriptions: data.subscriptions.map((sub) =>
      sub.id === id ? { ...sub, monthlyCents, schedule, taxRate } : sub,
    ),
  });
  return true;
}

export function removeSubscription(id: string) {
  refreshLedger();
  if (!canEditCapital(current.scenario)) return;
  const { data } = current;
  commit({
    ...data,
    subscriptions: data.subscriptions.filter((item) => item.id !== id),
  });
}

export function availableForGoals(data: LedgerData) {
  return (
    (data.dailyCapitalCents.at(-1) ?? 0) -
    data.goals.reduce((sum, goal) => sum + goal.allocatedCents, 0)
  );
}

export function saveGoal(
  name: string,
  targetCents: number | null,
  deadline?: string,
  id?: string,
) {
  refreshLedger();
  const { data, scenario } = current;
  if (!canEditCapital(scenario)) return "Goals are unavailable.";
  if (!name.trim()) return "Enter a goal name.";
  if (
    targetCents === null ||
    !Number.isSafeInteger(targetCents) ||
    targetCents <= 0
  )
    return "Enter a positive target in MAD.";
  if (deadline !== undefined) {
    const time = Date.parse(deadline);
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(deadline) ||
      !Number.isFinite(time) ||
      new Date(time).toISOString().slice(0, 10) !== deadline
    )
      return "Choose a valid deadline.";
  }
  const previous = data.goals.find((goal) => goal.id === id);
  if (id !== undefined && !previous) return "This goal is unavailable.";
  const allocatedCents = previous?.allocatedCents ?? 0;
  if (targetCents < allocatedCents)
    return "Release funds before lowering the target below its allocation.";
  const goal: Goal = {
    id: id ?? `goal-${nextId++}`,
    name: name.trim(),
    targetCents,
    deadline,
    allocatedCents,
  };
  commit({
    ...data,
    goals: previous
      ? data.goals.map((item) => (item.id === id ? goal : item))
      : [...data.goals, goal],
  });
}

export function adjustGoalFunding(id: string, delta: number) {
  refreshLedger();
  const { data, scenario } = current;
  const goal = data.goals.find((item) => item.id === id);
  if (!canEditCapital(scenario) || !goal) return "This goal is unavailable.";
  if (!Number.isSafeInteger(delta) || !delta)
    return "Enter a positive amount in MAD.";
  if (delta > goal.targetCents - goal.allocatedCents)
    return "That amount exceeds the goal target.";
  if (delta > 0 && delta > availableForGoals(data))
    return "That amount exceeds your available balance.";
  if (-delta > goal.allocatedCents)
    return "That amount exceeds the funds in this goal.";
  commit({
    ...data,
    goals: data.goals.map((item) =>
      item.id === id
        ? { ...item, allocatedCents: item.allocatedCents + delta }
        : item,
    ),
  });
}
