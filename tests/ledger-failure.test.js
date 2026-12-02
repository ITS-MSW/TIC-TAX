import { expect, test } from "bun:test";
import { sqlite } from "./ledgerHarness";
import { effects, validate } from "../src/components/data/ledger/actions";

const day = "2026-01-01";

test("interrupted initialization rolls back schema, version and opening together", () => {
  const ledger = sqlite(),
    run = ledger.db.runSync;
  ledger.db.runSync = (sql, ...args) => {
    if (sql.startsWith("INSERT INTO opening")) throw Error("Interrupted");
    return run(sql, ...args);
  };
  expect(() => ledger.open(-10, day)).toThrow();
  expect(ledger.db.getAllSync("PRAGMA user_version")[0].user_version).toBe(0);
  expect(
    ledger.db.getAllSync("SELECT * FROM sqlite_master WHERE type='table'"),
  ).toEqual([]);
  ledger.db.runSync = run;
  expect(ledger.open(-10, day).dailyCapitalCents).toEqual([-10]);
  expect(ledger.open(100, day).dailyCapitalCents).toEqual([-10]);
  ledger.db.closeSync();
});

test("SQLite full does not leave a posting, debit or consumed operation key", () => {
  const ledger = sqlite();
  ledger.open(100, day);
  const a = {
    type: "entry",
    entry: { name: "A".repeat(100000), amountCents: -30, icon: "General" },
  };
  const save = () =>
    ledger.write(
      "item",
      JSON.stringify(a),
      day,
      (data) => effects(a, data, "item", day),
      validate,
    );
  const [{ page_count }] = ledger.db.getAllSync("PRAGMA page_count");
  ledger.db.execSync("PRAGMA max_page_count=" + page_count);
  expect(save).toThrow(/full/i);
  expect(ledger.read(day)).toMatchObject({
    transactions: [],
    dailyCapitalCents: [100],
  });
  expect(ledger.db.getAllSync("SELECT * FROM operations")).toEqual([]);
  ledger.db.execSync("PRAGMA max_page_count=1000");
  expect(save().dailyCapitalCents).toEqual([70]);
  expect(save().transactions).toHaveLength(1);
  ledger.db.closeSync();
});
