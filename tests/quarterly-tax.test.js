import { expect, test } from "bun:test";
import { profile } from "./ledgerHarness";
import {
  quarters,
  quarterStatus,
  payMonth,
  reserved,
  spendable,
  assessment,
} from "../src/components/data/ledger/taxes";
import { availableForGoals } from "../src/components/data/ledger/actions";
import { spendingInRange, dayOf } from "../src/lib/spending";
import { runwayDays } from "../src/lib/runway";
const april = { start: dayOf("2026-04-01"), end: dayOf("2026-04-30") };
const receipt = (amountCents, rate) => ({
  type: "entry",
  entry: { name: "Receipt", icon: "Work", amountCents, rate },
});
function example() {
  const { act, ledger } = profile();
  const position = (d) => [
    d.dailyCapitalCents.at(-1),
    reserved(d),
    spendable(d),
  ];
  expect(position(act("Jan", receipt(100000, 5), "2026-01-15"))).toEqual([
    100000, 5000, 95000,
  ]);
  expect(position(act("Mar", receipt(200000, 10), "2026-03-31"))).toEqual([
    300000, 25000, 275000,
  ]);
  const data = act("Apr", receipt(40000, 20), "2026-04-01");
  expect(position(data)).toEqual([340000, 33000, 307000]);
  expect(Math.round(runwayDays(spendable(data), 300000))).toBe(31);
  expect(Math.round(runwayDays(spendable(data) - 50000, 300000))).toBe(26);
  act("g", { type: "goal", name: "Goal", targetCents: 400000 }, "2026-04-01");
  expect(
    availableForGoals(
      act(
        "f",
        { type: "fund", id: "g", delta: 300000, expected: 0 },
        "2026-04-01",
      ),
    ),
  ).toBe(7000);
  const pay = {
    type: "payment",
    quarter: "2026 Q1",
    assessed: 25000,
    paid: 0,
    cents: 25000,
    date: "2026-04-10",
  };
  return { act, ledger, position, pay };
}
test("payment lowers cash and reserve together; correction keeps audit history but removes Taxes spending", () => {
  const { act, position, pay } = example();
  const data = act("payment", pay, "2026-04-10");
  expect(position(data)).toEqual([315000, 8000, 307000]);
  expect(availableForGoals(data)).toBe(7000);
  expect(spendingInRange(data.transactions, april).groups[0]).toMatchObject({
    name: "Taxes",
    cents: 25000,
  });
  expect(
    spendingInRange(data.transactions, {
      start: dayOf("2026-03-01"),
      end: dayOf("2026-03-31"),
    }).total,
  ).toBe(0);
  expect(act("payment", pay, "2026-04-11").transactions.length).toBe(4);
  expect(() => act("again", pay, "2026-04-11")).toThrow();
  expect(() =>
    act("zero", { ...pay, paid: 25000, cents: 0 }, "2026-04-11"),
  ).toThrow();
  const fixed = act("wrong", { type: "reverse", id: "payment" }, "2026-05-01");
  expect(position(fixed)).toEqual([340000, 33000, 307000]);
  expect(spendingInRange(fixed.transactions, april).total).toBe(0);
  expect(fixed.transactions.find((r) => r.id === "payment").reversed.date).toBe(
    "2026-05-01",
  );
});
test("overpayment stays in its paid quarter after a receipt correction", () => {
  const { act, position, pay } = example();
  act("payment", pay, "2026-04-10");
  const fixed = act("wrong", { type: "reverse", id: "Jan" }, "2026-04-11");
  expect(position(fixed)).toEqual([215000, 8000, 207000]);
  expect(quarters(fixed.transactions)[0]).toMatchObject({
    assessed: 20000,
    paid: 25000,
    excess: 5000,
    outstanding: 0,
  });
  expect(spendingInRange(fixed.transactions, april).total).toBe(25000);
  expect(availableForGoals(fixed)).toBe(-93000);
});
test("partial payments cannot replay stale balances or hide ordinary merchants named Taxes", () => {
  const { act, position, pay } = example();
  expect(
    position(act("partial", { ...pay, cents: 10000 }, "2026-04-10")),
  ).toEqual([330000, 23000, 307000]);
  expect(() => act("stale", { ...pay, cents: 1000 }, "2026-04-10")).toThrow();
  const data = act(
    "merchant",
    {
      type: "entry",
      entry: { name: "Taxes", amountCents: -100, icon: "General" },
    },
    "2026-04-10",
  );
  expect(
    spendingInRange(data.transactions, april).groups.map((g) => g.key),
  ).toEqual(["tax-payment", "merchant/taxes"]);
});
test("row rounding and immutable local dates survive year rollover and late payment", () => {
  expect([1, 5, 10, 20].map((rate) => assessment(19, rate).cents)).toEqual([
    0, 0, 1, 3,
  ]);
  const { act } = profile(0, "2026-12-31");
  act("tiny1", receipt(19, 5), "2026-12-31");
  act("tiny2", receipt(19, 5), "2026-12-31");
  act("dec", receipt(10000, 5), "2026-12-31");
  const [q, next] = quarters(
    act("jan", receipt(10000, 1), "2027-01-01").transactions,
  );
  expect([
    q.id,
    q.assessed,
    payMonth(q.id),
    next.id,
    payMonth(next.id),
  ]).toEqual(["2026 Q4", 500, "2027-01", "2027 Q1", "2027-04"]);
  expect(quarterStatus(q, "2027-01-31")).toBe("Due this month");
  expect(quarterStatus(q, "2027-02-01")).toBe("Overdue");
  const data = act(
    "late",
    {
      type: "payment",
      date: "2027-02-03",
      quarter: q.id,
      assessed: 500,
      paid: 0,
      cents: 500,
    },
    "2027-02-05",
  );
  expect(
    spendingInRange(data.transactions, {
      start: dayOf("2027-02-01"),
      end: dayOf("2027-02-28"),
    }).total,
  ).toBe(500);
});
test("the received local business date survives a time zone change across New Year", async () => {
  const { localDay } =
    await import("../src/components/data/subscriptionSchedule");
  const previous = process.env.TZ;
  try {
    process.env.TZ = "America/Los_Angeles";
    const before = localDay(new Date("2027-01-01T07:59:59Z"));
    const after = localDay(new Date("2027-01-01T08:00:01Z"));
    expect([before, after]).toEqual(["2026-12-31", "2027-01-01"]);
    const { act, ledger } = profile(0, before);
    act("before", receipt(10000, 1), before);
    act("after", receipt(10000, 20), after);
    process.env.TZ = "Asia/Tokyo";
    const q = quarters(ledger.read("2027-02-01").transactions);
    expect(q.map((x) => [x.id, x.assessed, payMonth(x.id)])).toEqual([
      ["2026 Q4", 100, "2027-01"],
      ["2027 Q1", 2000, "2027-04"],
    ]);
    ledger.db.closeSync();
  } finally {
    if (previous === undefined) delete process.env.TZ;
    else process.env.TZ = previous;
  }
});
