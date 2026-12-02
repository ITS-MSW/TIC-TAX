import { test, expect } from "bun:test";
import {
  getAssumedRate,
  setAssumedRate,
  invoiceNeeded,
  addItem,
  getDraft,
  executeDraft,
} from "../src/components/screens/regrets/purchaseDraft";
import { profile } from "./ledgerHarness";
import { spendable } from "../src/components/data/ledger/taxes";
import { runwayDays } from "../src/lib/runway";
test("changing the forecast assumption never posts; retries acknowledge the saved item after a lost response", () => {
  const { act, ledger } = profile();
  const entry = (name, amountCents, rate) => ({
    type: "entry",
    entry: { name, amountCents, rate, icon: "Work" },
  });
  act("a", entry("First", 100000, 5));
  act("b", entry("Second", 200000, 10));
  act("c", entry("Third", 40000, 20));
  expect(getAssumedRate()).toBe(1);
  addItem("Case", 10000, "case");
  addItem("Monitor", 40000, "monitor");
  for (const [rate, gross] of [
    [1, 50506],
    [5, 52632],
    [10, 55556],
    [20, 62500],
  ]) {
    setAssumedRate(rate);
    expect(invoiceNeeded(50000)).toBe(gross);
    expect(ledger.read("2026-01-01").transactions).toHaveLength(3);
  }
  expect(invoiceNeeded(Number.MAX_SAFE_INTEGER)).toBeNaN();
  function record(item) {
    act(item.key, {
      type: "entry",
      entry: {
        name: item.name,
        amountCents: -item.cents,
        category: "Sandbox",
        icon: "General",
      },
    });
    return true;
  }
  const failed = executeDraft(
    getDraft(),
    (item) => record(item) && item.name !== "Monitor",
  );
  expect(failed.failedItem.name).toBe("Monitor");
  executeDraft(getDraft(), record);
  const data = ledger.read("2026-01-01");
  expect(data.transactions).toHaveLength(5);
  expect(spendable(data)).toBe(257000);
  expect(Math.round(runwayDays(spendable(data), 300000))).toBe(26);
  expect(getAssumedRate()).toBe(1);
});
