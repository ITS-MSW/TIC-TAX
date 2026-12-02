import type { Subscription } from "@/src/components/data/schema";

export function subscriptionCharge({
  monthlyCents,
  taxRate,
}: Pick<Subscription, "monthlyCents" | "taxRate">) {
  const rate = taxRate ?? 0;
  const taxCents =
    Math.floor(monthlyCents / 100) * rate +
    Math.round(((monthlyCents % 100) * rate) / 100);
  return { taxCents, totalCents: monthlyCents + taxCents };
}

export function monthlyBurn(subscriptions: readonly Subscription[]) {
  return subscriptions.reduce(
    (sum, item) => sum + subscriptionCharge(item).totalCents,
    0,
  );
}

export const daysPerMonth = 30;

export function runwayDays(capital: number, monthlyCents: number) {
  if (capital < 0) return 0;
  return monthlyCents === 0 ? Infinity : capital / (monthlyCents / daysPerMonth);
}

export function runwayForecast(
  capital: number,
  monthlyCents: number,
  horizon: number,
) {
  const daysCovered = runwayDays(capital, monthlyCents);
  const remainingCents = Math.round(
    capital - monthlyCents * (horizon / daysPerMonth),
  );
  return { daysCovered, remainingCents };
}

export const runwayMoods = ["Crying", "Mad", "Indifferent", "Happy"] as const;
export type RunwayMood = (typeof runwayMoods)[number];
export const happyRunwayDays = 91;

export function runwayMood(wholeDays: number): RunwayMood {
  if (wholeDays < 10) return "Crying";
  if (wholeDays <= 30) return "Mad";
  if (wholeDays < happyRunwayDays) return "Indifferent";
  return "Happy";
}
