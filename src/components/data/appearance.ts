import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";
import { Uniwind } from "uniwind";
import { useSyncExternalStore } from "react";

export const appearanceOptions = ["System", "Light", "Dark"] as const;
export type AppearancePreference = (typeof appearanceOptions)[number];

const key = "tic-tax.appearance.v1";
const nativeOptions = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};
let current: AppearancePreference = "System";
let restored = false;
const listeners = new Set<() => void>();

function isPreference(value: string | null): value is AppearancePreference {
  return value !== null && appearanceOptions.includes(value as AppearancePreference);
}

function readStoredAppearance(): AppearancePreference {
  try {
    const value =
      Platform.OS === "web"
        ? typeof localStorage === "undefined"
          ? null
          : localStorage.getItem(key)
        : SecureStore.getItem(key, nativeOptions);
    return isPreference(value) ? value : "System";
  } catch {
    return "System";
  }
}

function persistAppearance(value: AppearancePreference) {
  try {
    if (Platform.OS === "web") {
      if (typeof localStorage !== "undefined") localStorage.setItem(key, value);
    } else SecureStore.setItem(key, value, nativeOptions);
  } catch {
    // Appearance remains usable for this session when persistence is unavailable.
  }
}

export function getAppearance() {
  return current;
}

function subscribeAppearance(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useAppearance() {
  return useSyncExternalStore(subscribeAppearance, getAppearance, getAppearance);
}

export function restoreAppearance() {
  if (restored) return current;
  restored = true;
  current = readStoredAppearance();
  applyAppearance(current);
  listeners.forEach((listener) => listener());
  return current;
}

export function setAppearance(value: AppearancePreference) {
  current = value;
  restored = true;
  applyAppearance(value);
  persistAppearance(value);
  listeners.forEach((listener) => listener());
}

export function applyAppearance(value: AppearancePreference) {
  Uniwind.setTheme(
    value === "System" ? "system" : (value.toLowerCase() as "light" | "dark"),
  );
}
