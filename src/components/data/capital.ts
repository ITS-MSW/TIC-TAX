import { useSyncExternalStore } from "react";
import type { HomeData } from "./schema";

export const mirageEnabled =
  __DEV__ && process.env.EXPO_PUBLIC_MIRAGE === "true";
export const scenarios = ["Populated", "Empty", "Loading", "Error"] as const;
export type Scenario = (typeof scenarios)[number];

const empty: HomeData = { dailyCapitalCents: [] };
const seed: HomeData = mirageEnabled
  ? (require("./mirage.json") as typeof import("./mirage.json"))
  : empty;
let populated = seed;
let current: { scenario: Scenario; data: HomeData } = {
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
  populated = seed;
  showScenario("Populated");
}

export function canEditCapital(scenario: Scenario) {
  return mirageEnabled && (scenario === "Populated" || scenario === "Empty");
}

export function setCapital(cents: number) {
  if (!canEditCapital(current.scenario) || !Number.isSafeInteger(cents)) return;
  populated = {
    dailyCapitalCents: [...current.data.dailyCapitalCents.slice(0, -1), cents],
  };
  showScenario("Populated");
}
