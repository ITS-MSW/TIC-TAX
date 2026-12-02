import * as SecureStore from "expo-secure-store";

const key = "tic-tax.app-lock.v1";
const options = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};

export const readLock = () => SecureStore.getItemAsync(key, options);
export const writeLock = (value: string) =>
  SecureStore.setItemAsync(key, value, options);

// Serialize a pending PIN write with the next foreground session's initial read.
let pending = Promise.resolve();
export function withLock<T>(action: () => Promise<T>): Promise<T> {
  const result = pending.then(action);
  pending = result.then(
    () => {},
    () => {},
  );
  return result;
}
