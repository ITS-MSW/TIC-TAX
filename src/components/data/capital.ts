import { uuid } from "expo";
import { AppState } from "react-native";
import { useSyncExternalStore } from "react";
import { localDay } from "./subscriptionSchedule";
import {
  defaultSubscriptionTaxRate,
  subscriptionTaxRates,
  type SubscriptionTaxRate,
  type LedgerData,
  type TransactionPreset,
} from "./schema";
import { openNativeLedger } from "./ledger/database";
import type { Ledger } from "./ledger/store";
import {
  effects,
  nextBill,
  validate,
  type Action,
  type Entry,
  type Payment,
} from "./ledger/actions";
import { applySession } from "./ledger/mirage";
import {
  releaseInvoice,
  collectInvoices,
  verifyInvoice,
} from "@/src/lib/invoice";
export { availableForGoals } from "./ledger/actions";
export const operationKey = () => uuid.v4();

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

let ledger: Ledger | undefined;
const claims = new Map<string, string>();

function publish(scenario: Scenario, data: LedgerData) {
  current = { scenario, data };
  listeners.forEach((notify) => notify());
}

function write(action: Action, key: string, today: string) {
  const request = JSON.stringify(action);
  const build = (data: LedgerData) => {
    if (ledger && action.type === "entry" && action.entry.invoice)
      verifyInvoice(action.entry.invoice);
    return effects(action, data, key, today);
  };
  if (ledger) return ledger.write(key, request, today, build, validate);
  if (!mirageEnabled) throw Error("Ledger locked.");
  const source = current.scenario === "Empty" ? empty : populated;
  if (claims.has(key)) {
    if (claims.get(key) !== request) throw Error("Conflicting retry.");
    return source;
  }
  const next = applySession(source, build(source), today);
  validate(next);
  claims.set(key, request);
  return next;
}

function reconcile(today: string) {
  if (!ledger && !mirageEnabled) return;
  if (ledger) populated = ledger.read(today);
  else if (today > closingDay && populated.dailyCapitalCents.length) {
    const elapsed = Math.min(
      30,
      (Date.parse(today) - Date.parse(closingDay)) / 86400000,
    );
    populated = {
      ...populated,
      dailyCapitalCents: [
        ...populated.dailyCapitalCents,
        ...Array(elapsed).fill(populated.dailyCapitalCents.at(-1)),
      ].slice(-30),
    };
  }
  postDueSubscriptions(today);
}

function postDueSubscriptions(today: string) {
  closingDay = today;
  let due;
  while ((due = nextBill(populated, today)))
    populated = write(due.action, due.key, today);
}

export function startSubscriptionClock() {
  let timer: ReturnType<typeof setTimeout>;
  function check() {
    clearTimeout(timer);
    if ((ledger || mirageEnabled) && current.scenario === "Populated") {
      try {
        reconcile(localDay(new Date()));
        publish("Populated", populated);
      } catch {
        publish("Error", empty);
      }
    }
    const now = new Date();
    timer = setTimeout(
      check,
      new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime() -
        now.getTime(),
    );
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

export function closeLedger() {
  if (mirageEnabled) return;
  const closing = ledger;
  ledger = undefined;
  closing?.db.closeSync();
}

export function lockLedger() {
  if (mirageEnabled) return;
  closeLedger();
  populated = empty;
  publish("Empty", empty);
}

export function applyOpeningBalance(cents: number) {
  if (mirageEnabled) throw Error("Real ledger unavailable.");
  const today = localDay(new Date());
  try {
    ledger = openNativeLedger();
    populated = ledger
      ? ledger.open(cents, today)
      : { ...empty, dailyCapitalCents: [cents] };
    if (ledger) postDueSubscriptions(today);
    validate(populated);
    if (ledger) collectInvoices(populated.transactions);
    publish("Populated", populated);
  } catch (error) {
    lockLedger();
    throw error;
  }
}

export function showScenario(scenario: Scenario) {
  if (mirageEnabled)
    publish(scenario, scenario === "Populated" ? populated : empty);
}
export function resetCapital() {
  if (!mirageEnabled) return;
  for (const row of populated.transactions)
    if (row.invoice) releaseInvoice(row.invoice);
  claims.clear();
  populated = seed;
  closingDay = localDay(new Date());
  showScenario("Populated");
}
export function canEditCapital(scenario: Scenario) {
  return (
    (!!ledger || mirageEnabled) &&
    (scenario === "Empty" || scenario === "Populated")
  );
}
function submit(action: Action, key: string) {
  if (!canEditCapital(current.scenario)) return "Ledger unavailable.";
  const today = localDay(new Date());
  try {
    if (current.scenario !== "Empty") reconcile(today);
    populated = write(action, key, today);
    publish("Populated", populated);
    if (action.type === "service") {
      reconcile(today);
      publish("Populated", populated);
    }
  } catch (error) {
    if (ledger) {
      try {
        populated = ledger.read(today);
        publish("Populated", populated);
      } catch {
        publish("Error", empty);
      }
    }
    return error instanceof Error ? error.message : "Couldn’t save. Try again.";
  }
}
export const reverseTransaction = (id: string) =>
  submit({ type: "reverse", id }, "reverse/" + id);
export const recordPayment = (payment: Payment, key: string) =>
  submit(payment, key);
export const recordTransaction = (entry: Entry, key: string) =>
  !submit({ type: "entry", entry }, key);
export const setCapital = (
  cents: number,
  expected = current.data.dailyCapitalCents.at(-1),
  key = operationKey(),
) => !submit({ type: "balance", cents, expected }, key);
export const savePreset = (
  preset: Omit<TransactionPreset, "id">,
  id?: string,
  key = operationKey(),
) => !submit({ type: "preset", preset, id }, key);
export const removePreset = (id: string) =>
  !submit({ type: "remove", collection: "preset", id }, "remove/preset/" + id);
export const addSubscription = (
  name: string,
  monthlyCents: number,
  day?: number,
  taxRate = defaultSubscriptionTaxRate,
  key = operationKey(),
  createdAt = Date.now(),
) =>
  !submit(
    { type: "service", name, monthlyCents, day, taxRate, createdAt },
    key,
  );
export function setSubscriptionBilling(
  id: string,
  monthlyCents: number,
  day: number | undefined,
  taxRate: SubscriptionTaxRate | undefined,
  key = operationKey(),
) {
  const old = current.data.subscriptions.find((s) => s.id === id);
  return (
    !!old &&
    !submit(
      {
        type: "service",
        id,
        name: old.name,
        createdAt: old.createdAt,
        monthlyCents,
        day,
        taxRate,
      },
      key,
    )
  );
}
export const removeSubscription = (id: string) =>
  !submit(
    { type: "remove", collection: "service", id },
    "remove/service/" + id,
  );
export const saveGoal = (
  name: string,
  targetCents: number | null,
  deadline?: string,
  id?: string,
  key = operationKey(),
) => submit({ type: "goal", name, targetCents, deadline, id }, key);
export const adjustGoalFunding = (
  id: string,
  delta: number,
  expected: number,
  key = operationKey(),
) => submit({ type: "fund", id, delta, expected }, key);
