const key = "tic-tax.app-lock.v1";

export const readLock = async () => localStorage.getItem(key);
export const writeLock = async (value: string) =>
  localStorage.setItem(key, value);
export const withLock = <T>(action: () => Promise<T>) =>
  navigator.locks.request(key, action);
