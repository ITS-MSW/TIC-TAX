import { encodeBase64, hash } from "bcryptjs";
import { uuid } from "expo";
import { comparePin } from "./comparePin";
import { mirageEnabled } from "./capital";
import { readLock, withLock, writeLock } from "./lockStorage";
import {
  biometricsAvailable,
  createCredential,
  deleteCredential,
  readCredential,
} from "./biometricStorage";

type Lock = {
  biometricId?: string;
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
  // An unusable optional registration must still allow PIN recovery.
  if (
    typeof record.biometricId !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(record.biometricId)
  )
    delete record.biometricId;
  return record;
}

const write = (record: Lock) => writeLock(JSON.stringify(record));

async function withRealLock<T>(action: () => Promise<T>) {
  if (mirageEnabled) throw new Error("Real setup is unavailable in Mirage");
  return withLock(action);
}

export const getSetup = () =>
  withRealLock<"welcome" | "create" | "unlock" | "biometric">(async () => {
    const record = await read();
    if (record?.verifier) return record.biometricId ? "biometric" : "unlock";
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

export function setBiometricUnlock(
  enable: boolean,
  pinVerifier: string | null,
  isCurrent: () => boolean,
) {
  return withRealLock(async () => {
    const record = await read();
    if (!isCurrent() || !record?.verifier || record.openingCents === null)
      throw new Error("Unlock required");
    if (!enable) {
      if (record.biometricId) await deleteCredential();
      await write({ ...record, biometricId: undefined });
      return;
    }
    if (record.biometricId || record.verifier !== pinVerifier || !biometricsAvailable())
      throw new Error("PIN and enrolled biometrics required");
    const id = uuid.v4();
    try {
      await createCredential(id);
      if (!isCurrent()) throw new Error("Session closed");
      await write({ ...record, biometricId: id });
    } catch (error) {
      await deleteCredential();
      throw error;
    }
  });
}

export async function verifyBiometric(isCurrent: () => boolean) {
  const registration = await withRealLock(read);
  if (!isCurrent() || !registration?.biometricId || !registration.verifier)
    return { error: "Enter your PIN." } as const;
  if (registration.retryAt > Date.now())
    return { error: "Try again in a minute." } as const;

  // Leave PIN storage available while the OS waits for the user's scan.
  const credential = await readCredential();
  return withRealLock(async () => {
    const record = await read();
    if (
      !isCurrent() ||
      !record ||
      record.openingCents === null ||
      record.biometricId !== registration.biometricId ||
      record.verifier !== registration.verifier
    )
      return { error: "Enter your PIN." } as const;
    if (record.retryAt > Date.now()) return { error: "Try again in a minute." } as const;
    if (credential !== registration.biometricId) {
      await write({ ...record, biometricId: undefined });
      await deleteCredential();
      return { expired: true, error: "Enter your PIN to set up biometric unlock again." } as const;
    }
    if (record.attempts) await write({ ...record, attempts: 0, retryAt: 0 });
    return { cents: record.openingCents } as const;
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
