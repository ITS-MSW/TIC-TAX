import type { LedgerData } from "../schema";
import type { Change } from "./store";
import { checked } from "./money";

export function applySession(
  data: LedgerData,
  changes: Change[],
  today: string,
): LedgerData {
  for (const c of changes) {
    if (c.type === "post" || c.type === "adjust") {
      const cents = c.type === "post" ? c.row.amountCents : c.cents;
      const age =
        c.type === "post"
          ? (Date.parse(today) - Date.parse(c.row.date)) / 86400000
          : 0;
      const history = data.dailyCapitalCents.length
        ? data.dailyCapitalCents
        : [0];
      data = {
        ...data,
        dailyCapitalCents: history.map((n, i) =>
          i >= history.length - 1 - age ? checked(n + cents) : n,
        ),
      };
      if (c.type === "post")
        data = {
          ...data,
          transactions: [c.row, ...data.transactions].sort((a, b) =>
            (b.date ?? "").localeCompare(a.date ?? ""),
          ),
        };
    } else if (c.type === "reverse") {
      const row = data.transactions.find((t) => t.id === c.id)!;
      const age = row.date
        ? (Date.parse(today) - Date.parse(row.date)) / 86400000
        : 0;
      data = {
        ...data,
        dailyCapitalCents: data.dailyCapitalCents.map((n, i) =>
          i >= data.dailyCapitalCents.length - 1 - age
            ? checked(n - row.amountCents)
            : n,
        ),
        transactions: data.transactions.map((t) =>
          t === row
            ? {
                ...t,
                reversed: {
                  id: "reverse/" + row.id,
                  date: today,
                  recordedAt: c.recordedAt,
                },
              }
            : t,
        ),
      };
    } else if (c.type === "remove") {
      data =
        c.collection === "preset"
          ? { ...data, presets: data.presets.filter((p) => p.id !== c.id) }
          : {
              ...data,
              subscriptions: data.subscriptions.filter((s) => s.id !== c.id),
            };
    } else {
      const replace = <T extends { id: string }>(
        items: readonly T[],
        value: T,
      ) =>
        items.some((i) => i.id === value.id)
          ? items.map((i) => (i.id === value.id ? value : i))
          : [...items, value];
      if (c.type === "goal")
        data = { ...data, goals: replace(data.goals, c.value) };
      if (c.type === "service")
        data = { ...data, subscriptions: replace(data.subscriptions, c.value) };
      if (c.type === "preset")
        data = { ...data, presets: replace(data.presets, c.value) };
    }
  }
  return data;
}
