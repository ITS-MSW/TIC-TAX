import { encodeBase64, hash } from "bcryptjs";
import { uuid } from "expo";
import { comparePin } from "./comparePin";
import { mirageEnabled } from "./capital";
import { readLock, withLock, writeLock } from "./lockStorage";

type Lock = {
  verifier: string | null;
  openingCents: number | null;
  attempts: number;
  retryAt: number;
};

async function read(): Promise<Lock | null> {
  const raw = await readLock();
  if (raw === null) return null;
  const record = JSON.parse(raw);
  if (
    !record ||
    !(
      record.verifier === null ||
      (typeof record.verifier === "string" &&
        /^\$2b\$10\$[./A-Za-z0-9]{53}$/.test(record.verifier))
    ) ||
    !(
      record.openingCents === null || Number.isSafeInteger(record.openingCents)
    ) ||
    !Number.isSafeInteger(record.attempts) ||
    record.attempts < 0 ||
    !Number.isSafeInteger(record.retryAt) ||
    record.retryAt < 0
  ) {
    throw new Error("Invalid app lock record");
  }
  return record;
}

const write = (record: Lock) => writeLock(JSON.stringify(record));

async function withRealLock<T>(action: () => Promise<T>) {
  if (mirageEnabled) throw new Error("Real setup is unavailable in Mirage");
  return withLock(action);
}

export const getSetup = () =>
  withRealLock<"welcome" | "create" | "unlock">(async () => {
    const record = await read();
    if (record?.verifier) return "unlock";
    return record && record.openingCents !== null ? "create" : "welcome";
  });

export function createPin(pin: string) {
  return withRealLock(async () => {
    const existing = await read();
    if (!/^\d{6}$/.test(pin) || existing?.verifier) throw new Error("Cannot create PIN");
    const bytes = uuid
      .v4()
      .replace(/-/g, "")
      .match(/../g)!
      .map((byte) => parseInt(byte, 16));
    const verifier = await hash(pin, "$2b$10$" + encodeBase64(bytes, 16));
    const record = {
      verifier,
      openingCents: existing?.openingCents ?? null,
      attempts: 0,
      retryAt: 0,
    };
    await write(record);
    return record;
  });
}

export function verifyPin(pin: string) {
  return withRealLock(async () => {
    const record = await read();
    if (!record?.verifier) throw new Error("Missing app lock");
    if (record.retryAt > Date.now())
      return { error: "Try again in a minute." } as const;
    if (!/^\d{6}$/.test(pin) || !(await comparePin(pin, record.verifier))) {
      const attempts = record.attempts + 1;
      const retryAt = attempts >= 5 ? Date.now() + 60000 : 0;
      await write({ ...record, attempts, retryAt });
      return {
        error: retryAt ? "Try again in a minute." : "Incorrect PIN. Try again.",
      } as const;
    }
    if (record.attempts) await write({ ...record, attempts: 0, retryAt: 0 });
    return { record } as const;
  });
}

export function saveOpeningBalance(verifier: string | null, cents: number) {
  return withRealLock(async () => {
    const record = await read();
    if (
      !verifier ||
      record?.verifier !== verifier ||
      !Number.isSafeInteger(cents)
    )
      throw new Error("Cannot finish setup");
    // A concurrent setup in another browser tab may already have finished.
    if (record.openingCents !== null) return record.openingCents;
    await write({ ...record, openingCents: cents });
    return cents;
  });
}
