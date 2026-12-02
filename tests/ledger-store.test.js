import { expect, test } from "bun:test";
import { Database } from "bun:sqlite";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Ledger } from "../src/components/data/ledger/store";

export function sqlite(path = ":memory:") {
  const db = new Database(path);
  return new Ledger({
    execSync: (sql) => db.exec(sql),
    runSync: (sql, ...args) => db.query(sql).run(...args),
    getAllSync: (sql, ...args) => db.query(sql).all(...args),
    closeSync: () => db.close(),
  });
}

test("SQLite opens once, replays acknowledged operations and rolls back every failed effect", () => {
  const dir = mkdtempSync(join(tmpdir(), "tic-tax-"));
  try {
    const path = join(dir, "ledger.db"),
      day = "2026-01-01";
    let ledger = sqlite(path);
    expect(ledger.open(-100, day).dailyCapitalCents).toEqual([-100]);
    const post = () => [
      {
        type: "post",
        row: {
          id: "a",
          date: day,
          name: "Receipt",
          icon: "Work",
          amountCents: 200,
        },
      },
    ];
    expect(() =>
      ledger.write("key", "receipt", day, post, () => {
        throw Error("failure");
      }),
    ).toThrow();
    expect(ledger.read(day).transactions).toHaveLength(0);
    ledger.write("key", "receipt", day, post, () => {});
    ledger.db.closeSync();
    ledger = sqlite(path);
    expect(ledger.open(0, "2026-01-02").dailyCapitalCents).toEqual([100, 100]);
    expect(
      ledger.write(
        "key",
        "receipt",
        day,
        () => {
          throw Error("replay");
        },
        () => {},
      ).transactions,
    ).toHaveLength(1);
    expect(() =>
      ledger.write("key", "different", day, post, () => {}),
    ).toThrow();
    ledger.db.closeSync();
  } finally {
    rmSync(dir, { recursive: true });
  }
});

test("an incompatible database or missing opening never gets silently reseeded", () => {
  const ledger = sqlite();
  ledger.open(0, "2026-01-01");
  ledger.db.execSync("DELETE FROM opening");
  expect(() => ledger.open(500, "2026-01-02")).toThrow();
  ledger.db.execSync("PRAGMA user_version=2");
  expect(() => ledger.open(500, "2026-01-02")).toThrow();
});
