import { expect, test } from "bun:test";
import { sqlite } from "./ledger-store.test";
import {
  effects,
  nextBill,
  validate,
} from "../src/components/data/ledger/actions";

export function profile(opening = 0, start = "2026-01-01") {
  const ledger = sqlite();
  ledger.open(opening, start);
  const act = (key, action, day = start) =>
    ledger.write(
      key,
      JSON.stringify(action),
      day,
      (data) => effects(action, data, key, day),
      validate,
    );
  function catchUp(day) {
    let data = ledger.read(day),
      bill;
    while ((bill = nextBill(data, day))) data = act(bill.key, bill.action, day);
    return data;
  }
  return { ledger, act, catchUp };
}

test("monthly claims keep clamped dates, prior terms and durable cursors beyond the chart", () => {
  const { act, catchUp, ledger } = profile(50000);
  const service = {
    type: "service",
    name: "Service",
    monthlyCents: 10000,
    taxRate: 20,
    day: 31,
    createdAt: 1,
  };
  act("s", service);
  const march = catchUp("2026-03-31");
  expect(
    march.transactions.map((r) => [
      r.date,
      r.amountCents,
      r.service.baseCents,
      r.tax.cents,
    ]),
  ).toEqual(
    ["2026-03-31", "2026-02-28", "2026-01-31"].map((d) => [
      d,
      -12000,
      10000,
      2000,
    ]),
  );
  expect(march.dailyCapitalCents.at(-1)).toBe(14000);
  expect(catchUp("2026-03-31").transactions).toEqual(march.transactions);
  act("edit", { ...service, id: "s", monthlyCents: 20000 }, "2026-04-01");
  const april = catchUp("2026-04-30");
  expect(april.transactions[0].amountCents).toBe(-24000);
  act(
    "remove",
    { type: "remove", collection: "service", id: "s" },
    "2026-05-01",
  );
  expect(catchUp("2026-06-30").transactions).toEqual(april.transactions);
  ledger.db.closeSync();
});

test("adjustments and goal funding check current balances under the write lock", () => {
  const { act, ledger } = profile(10000);
  act("goal", { type: "goal", targetCents: 15000, name: "Goal" });
  const fund = { type: "fund", id: "goal", delta: 9000, expected: 0 };
  act("fund", fund);
  act("fund", fund);
  expect(() => act("other", fund)).toThrow();
  act(
    "adjust",
    { type: "balance", expected: 10000, cents: -100 },
    "2026-01-02",
  );
  expect(ledger.read("2026-01-02").dailyCapitalCents).toEqual([10000, -100]);
  expect(() =>
    act("increase", { ...fund, expected: 9000, delta: 1 }),
  ).toThrow();
  expect(
    act("release", { ...fund, expected: 9000, delta: -100 }).goals[0]
      .allocatedCents,
  ).toBe(8900);
  expect(() =>
    act("unsafe", {
      type: "entry",
      entry: { name: "bad", amountCents: Number.MAX_SAFE_INTEGER + 1 },
    }),
  ).toThrow();
  ledger.db.closeSync();
});
