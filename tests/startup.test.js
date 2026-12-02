import { beforeEach, expect, mock, test } from "bun:test";
import { randomInt, randomUUID } from "node:crypto";

let raw;
const withLock = mock(async (action) => action());
const readLock = mock(async () => raw);
const writeLock = mock(async (value) => { raw = value; });
mock.module("../src/components/data/lockStorage", () => ({ withLock, readLock, writeLock }));
mock.module("expo", () => ({ uuid: { v4: randomUUID } }));
const mode = (mirageEnabled) => mock.module("../src/components/data/capital", () => ({ mirageEnabled }));
mode(false);
const { createPin, getSetup, saveOpeningBalance, verifyPin } = await import("../src/components/data/appLock");
const pin = () => String(randomInt(100000, 1000000));

beforeEach(() => {
  mode(false);
  raw = null;
  withLock.mockClear();
});

test("fresh setup and interrupted balance entry always resume behind the PIN", async () => {
  expect(await getSetup()).toBe("welcome");
  await expect(saveOpeningBalance(null, 0)).rejects.toThrow();
  const entry = pin();
  await createPin(entry);
  expect(await getSetup()).toBe("unlock");
  await expect(createPin(pin())).rejects.toThrow();
  await expect(saveOpeningBalance("stale", 0)).rejects.toThrow();
  const { record } = await verifyPin(entry);
  expect(record.openingCents).toBeNull();
  expect(await saveOpeningBalance(record.verifier, 0)).toBe(0);
  expect(await getSetup()).toBe("unlock");
  expect(await saveOpeningBalance(record.verifier, 100)).toBe(0);
});

test("a legacy balance enrolls once, then every start requires its PIN", async () => {
  raw = JSON.stringify({ verifier: null, openingCents: -2715, attempts: 0, retryAt: 0 });
  expect(await getSetup()).toBe("create");
  await expect(saveOpeningBalance(null, 0)).rejects.toThrow();
  const entry = pin();
  expect((await createPin(entry)).openingCents).toBe(-2715);
  expect(await getSetup()).toBe("unlock");
  expect((await verifyPin(entry)).record.openingCents).toBe(-2715);
});

test("switching through Mirage cannot read, change or unlock a real profile", async () => {
  const entry = pin();
  const { verifier } = await createPin(entry);
  await saveOpeningBalance(verifier, 241);
  const prior = raw;
  mode(true);
  withLock.mockClear();
  for (const action of [getSetup, () => createPin(entry), () => verifyPin(entry), () => saveOpeningBalance(verifier, 0)]) {
    await expect(action()).rejects.toThrow();
  }
  expect(withLock).not.toHaveBeenCalled();
  expect(raw === prior).toBe(true);
  mode(false);
  expect(await getSetup()).toBe("unlock");
  expect((await verifyPin(entry)).record.openingCents).toBe(241);
});

test("reopening setup does not clear a persisted retry delay", async () => {
  const entry = pin();
  const wrong = entry.slice(1) + "0" === entry ? "0" + entry.slice(1) : entry.slice(1) + "0";
  await createPin(entry);
  for (let i = 0; i < 5; i++) expect((await verifyPin(wrong)).record).toBeUndefined();
  expect(await getSetup()).toBe("unlock");
  expect((await verifyPin(entry)).error).toBe("Try again in a minute.");
  expect(JSON.parse(raw).retryAt).toBeGreaterThan(Date.now());
});

test("unreadable records and failed writes never complete setup", async () => {
  raw = "{}";
  await expect(getSetup()).rejects.toThrow();
  await expect(createPin(pin())).rejects.toThrow();
  raw = null;
  writeLock.mockImplementationOnce(async () => { throw new Error("storage unavailable"); });
  await expect(createPin(pin())).rejects.toThrow();
  expect(await getSetup()).toBe("welcome");
});
