import type { Subscription } from "@/src/components/data/schema";

export function monthlyBurn(subscriptions: readonly Subscription[]) {
  return subscriptions.reduce((sum, item) => sum + item.monthlyCents, 0);
}

export function runwayForecast(capital: number | undefined, burn: number) {
  const months =
    burn === 0
      ? Infinity
      : capital === undefined
        ? null
        : Math.max(0, capital) / burn;
  const parts: { value: number; unit: string }[] = [];
  if (months !== null && Number.isFinite(months)) {
    const whole = Math.floor(months);
    const roundedDays = Math.round((months - whole) * 30);
    const wholeMonths = whole + (roundedDays === 30 ? 1 : 0);
    const days = roundedDays % 30;
    if (wholeMonths)
      parts.push({
        value: wholeMonths,
        unit: wholeMonths === 1 ? "month" : "months",
      });
    if (days || !wholeMonths)
      parts.push({ value: days, unit: days === 1 ? "day" : "days" });
  }
  const label =
    months === Infinity
      ? "Unlimited runway"
      : parts.map(({ value, unit }) => `${value} ${unit}`).join(" ") ||
        "Runway unavailable";
  return { months, parts, label };
}
