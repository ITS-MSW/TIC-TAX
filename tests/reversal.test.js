import { test, expect } from "bun:test";
import { profile } from "./ledgerHarness";
import { spendingInRange, dayOf } from "../src/lib/spending";

test("reversal restates the original day, keeps source, goal, attachment and one audit record", () => {
  const { act, ledger } = profile(100000);
  act("goal", { type: "goal", targetCents: 50000, name: "Goal" });
  act("fund", { type: "fund", id: "goal", delta: 20000, expected: 0 });
  const invoice = {
    name: "Receipt.pdf",
    uri: "document-id",
    mimeType: "application/pdf",
  };
  act(
    "item",
    {
      type: "entry",
      entry: {
        name: "Item",
        amountCents: -12000,
        category: "Sandbox",
        icon: "General",
        invoice,
      },
    },
    "2026-01-02",
  );
  const range = { start: dayOf("2026-01-02"), end: dayOf("2026-01-02") };
  expect(
    spendingInRange(ledger.read("2026-01-02").transactions, range).total,
  ).toBe(12000);
  const correction = { type: "reverse", id: "item" };
  act("undo", correction, "2026-01-03");
  const data = act("undo", correction, "2026-01-04");
  expect(data.dailyCapitalCents).toEqual([100000, 100000, 100000, 100000]);
  expect(data.goals[0].allocatedCents).toBe(20000);
  expect(data.transactions[0]).toMatchObject({
    date: "2026-01-02",
    invoice,
    amountCents: -12000,
    reversed: { date: "2026-01-03" },
  });
  expect(spendingInRange(data.transactions, range).total).toBe(0);
  act("second", correction, "2026-01-04");
  expect(
    ledger.db.getAllSync("SELECT count(*) AS n FROM corrections")[0].n,
  ).toBe(1);
});

test("correcting February never frees the service/month claim", () => {
  const { act, catchUp } = profile();
  act("s", {
    type: "service",
    name: "Service",
    monthlyCents: 10000,
    taxRate: 20,
    day: 31,
    createdAt: 1,
  });
  const feb = catchUp("2026-02-28").transactions[0];
  act("undo", { type: "reverse", id: feb.id }, "2026-03-01");
  const march = catchUp("2026-03-31");
  expect(march.transactions).toHaveLength(3);
  expect(march.dailyCapitalCents.at(-1)).toBe(-24000);
  expect(catchUp("2026-03-31").transactions).toEqual(march.transactions);
});
