import type { Subscription } from "@/src/components/data/schema";

export function monthlyBurn(subscriptions: readonly Subscription[]) {
  return subscriptions.reduce((sum, item) => sum + item.monthlyCents, 0);
}

export const daysPerMonth = 30;

export function runwayForecast(
  capital: number,
  monthlyCents: number,
  horizon: number,
) {
  const dailyCents = monthlyCents / daysPerMonth;
  const daysCovered =
    capital < 0 ? 0 : monthlyCents === 0 ? Infinity : capital / dailyCents;
  const remainingCents = Math.round(
    capital - monthlyCents * (horizon / daysPerMonth),
  );
  return { daysCovered, remainingCents };
}
