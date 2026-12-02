import type {
  LedgerData,
  Subscription,
  Transaction,
  TransactionPreset,
  SubscriptionTaxRate,
} from "../schema";
import { subscriptionTaxRates } from "../schema";
import {
  dueDate,
  subscriptionSchedule,
  validBillingDay,
} from "../subscriptionSchedule";
import { monthlyBurn, subscriptionCharge } from "@/src/lib/runway";
import type { Change } from "./store";
import { checked, validDate } from "./money";

import { assessment, quarters, spendable } from "./taxes";
export type Entry = Pick<
  Transaction,
  "name" | "amountCents" | "category" | "clientName" | "invoice" | "icon"
> & { rate?: SubscriptionTaxRate };
export type Payment = {
  type: "payment";
  quarter: string;
  date: string;
  cents: number;
  assessed: number;
  paid: number;
};
export type Action =
  | Payment
  | { type: "entry"; entry: Entry }
  | { type: "balance"; cents: number; expected?: number }
  | { type: "preset"; preset: Omit<TransactionPreset, "id">; id?: string }
  | { type: "remove"; collection: "preset" | "service"; id: string }
  | {
      type: "service";
      name: string;
      monthlyCents: number;
      taxRate?: Subscription["taxRate"];
      day?: number;
      id?: string;
      createdAt: number;
    }
  | { type: "reverse"; id: string }
  | { type: "bill"; id: string; due: string }
  | {
      type: "goal";
      name: string;
      targetCents: number | null;
      deadline?: string;
      id?: string;
    }
  | { type: "fund"; id: string; delta: number; expected: number };

export function availableForGoals(data: LedgerData) {
  return checked(
    (spendable(data) ?? 0) -
      data.goals.reduce((sum, g) => checked(sum + g.allocatedCents), 0),
  );
}

export function validate(data: LedgerData) {
  const history = data.dailyCapitalCents;
  if (history.length) checked(history[history.length - 1] - history[0]);
  checked(monthlyBurn(data.subscriptions));
  availableForGoals(data);
  let expenses = 0;
  for (const tx of data.transactions) {
    if (!tx.reversed && tx.amountCents < 0)
      expenses = checked(expenses - tx.amountCents);
  }
}

export function effects(
  a: Action,
  data: LedgerData,
  key: string,
  today: string,
): Change[] {
  switch (a.type) {
    case "entry": {
      const { rate, ...e } = a.entry;
      if (!e.name.trim() || !checked(e.amountCents))
        throw Error("Enter a name and nonzero amount.");
      return [
        {
          type: "post",
          row: {
            ...e,
            assessment:
              e.amountCents > 0
                ? assessment(e.amountCents, rate ?? 1)
                : undefined,
            id: key,
            date: today,
            name: e.name.trim(),
            clientName:
              e.amountCents > 0 ? e.clientName?.trim() || undefined : undefined,
          },
        },
      ];
    }
    case "payment": {
      const q = quarters(data.transactions).find(
        (item) => item.id === a.quarter,
      );
      if (!q || q.assessed !== a.assessed || q.paid !== a.paid)
        throw Error(
          "The quarter changed. Review its balance and confirm again.",
        );
      if (
        !validDate(a.date) ||
        a.date > today ||
        checked(a.cents) <= 0 ||
        a.cents > q.outstanding
      )
        throw Error("Check the payment amount and date.");
      return [
        {
          type: "post",
          row: {
            id: key,
            name: "Taxes",
            icon: "General",
            amountCents: -a.cents,
            date: a.date,
            paymentQuarter: q.id,
          },
        },
      ];
    }
    case "reverse": {
      const row = data.transactions.find((t) => t.id === a.id);
      if (!row) throw Error("Posting unavailable.");
      return row.reversed
        ? []
        : [{ type: "reverse", id: a.id, recordedAt: new Date().toISOString() }];
    }
    case "balance": {
      const last = data.dailyCapitalCents.at(-1);
      if (a.expected !== last)
        throw Error("The balance changed. Review it again.");
      return [
        { type: "adjust", cents: checked(checked(a.cents) - (last ?? 0)) },
      ];
    }
    case "preset": {
      const p = a.preset;
      if (
        !p.name.trim() ||
        (p.amountCents !== null && checked(p.amountCents) <= 0) ||
        (a.id && !data.presets.some((item) => item.id === a.id))
      )
        throw Error("Invalid preset.");
      return [
        {
          type: "preset",
          value: { ...p, name: p.name.trim(), id: a.id ?? key },
        },
      ];
    }
    case "remove":
      return [a];
    case "service": {
      const old = data.subscriptions.find((s) => s.id === a.id);
      if (
        (a.id && !old) ||
        !a.name.trim() ||
        checked(a.monthlyCents) <= 0 ||
        (a.monthlyCents !== old?.monthlyCents && a.monthlyCents % 100 !== 0) ||
        (a.taxRate !== undefined &&
          !subscriptionTaxRates.includes(a.taxRate)) ||
        (a.day !== undefined && !validBillingDay(a.day))
      )
        throw Error("Invalid service.");
      const id = a.id ?? key;
      const schedule =
        a.day === undefined
          ? undefined
          : old?.schedule?.day === a.day
            ? old.schedule
            : subscriptionSchedule(id, a.day, today, data.transactions);
      return [
        {
          type: "service",
          value: {
            id,
            name: a.name.trim(),
            monthlyCents: a.monthlyCents,
            taxRate: a.taxRate,
            createdAt: old?.createdAt ?? a.createdAt,
            schedule,
          },
        },
      ];
    }
    case "bill": {
      const s = data.subscriptions.find((item) => item.id === a.id);
      if (!s?.schedule || s.schedule.nextDate !== a.due || a.due > today)
        throw Error("Stale billing date.");
      const { totalCents, taxCents } = subscriptionCharge(s);
      const row = {
        id: key,
        date: a.due,
        amountCents: -checked(totalCents),
        name: s.name,
        icon: s.name,
        service: { id: s.id, baseCents: s.monthlyCents },
        tax: s.taxRate && { rate: s.taxRate, cents: taxCents },
      };
      return [
        { type: "post", row },
        {
          type: "service",
          value: {
            ...s,
            schedule: {
              day: s.schedule.day,
              nextDate: dueDate(a.due, s.schedule.day, 1),
            },
          },
        },
      ];
    }
    case "goal": {
      const old = data.goals.find((g) => g.id === a.id);
      if (
        (a.id && !old) ||
        !a.name.trim() ||
        a.targetCents === null ||
        checked(a.targetCents) <= 0 ||
        (a.deadline !== undefined && !validDate(a.deadline))
      )
        throw Error("Check the goal name, target and deadline.");
      if (a.targetCents < (old?.allocatedCents ?? 0))
        throw Error("Release funds before lowering the target.");
      return [
        {
          type: "goal",
          value: {
            id: a.id ?? key,
            name: a.name.trim(),
            targetCents: a.targetCents,
            deadline: a.deadline,
            allocatedCents: old?.allocatedCents ?? 0,
          },
        },
      ];
    }
    case "fund": {
      const g = data.goals.find((item) => item.id === a.id);
      if (!g || g.allocatedCents !== a.expected)
        throw Error("Goal funding changed. Review it again.");
      if (
        !checked(a.delta) ||
        a.delta > g.targetCents - g.allocatedCents ||
        -a.delta > g.allocatedCents
      )
        throw Error("That amount exceeds the goal limit.");
      if (a.delta > 0 && a.delta > availableForGoals(data))
        throw Error("That amount exceeds your available balance.");
      return [
        {
          type: "goal",
          value: { ...g, allocatedCents: checked(g.allocatedCents + a.delta) },
        },
      ];
    }
  }
}

export function nextBill(data: LedgerData, today: string) {
  const service = data.subscriptions.find(
    (s) => s.schedule && s.schedule.nextDate <= today,
  );
  if (!service?.schedule) return;
  const due = service.schedule.nextDate;
  return {
    key: `sub-payment/${service.id}/${due.slice(0, 7)}`,
    action: { type: "bill" as const, id: service.id, due },
  };
}
