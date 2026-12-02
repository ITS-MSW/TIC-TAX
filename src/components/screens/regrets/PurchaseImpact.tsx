import { View } from "react-native";
import { useBalanceVisibility } from "@/src/components/data/currency";
import { Typography } from "@/src/components/ui/Typography";
import { PriceTag } from "@/src/components/ui/PriceTag";
import { runwayDays } from "@/src/lib/runway";
import { invoiceNeeded } from "./purchaseDraft";

export function PurchaseImpact({
  capital,
  burn,
  total,
}: {
  capital?: number;
  burn: number;
  total: number;
}) {
  const [hidden] = useBalanceVisibility();
  const remaining = capital === undefined ? undefined : capital - total;
  const days =
    !hidden &&
    capital !== undefined &&
    remaining !== undefined &&
    Number.isSafeInteger(remaining) &&
    burn > 0
      ? {
          before: Math.round(runwayDays(capital, burn)),
          after: Math.round(runwayDays(remaining, burn)),
        }
      : null;
  const lost = days ? days.before - days.after : 0;
  return (
    <View className="gap-gap">
      {days ? (
        <View>
          <Typography variant="title">
            {lost} {lost === 1 ? "day" : "days"} less
          </Typography>
          <Typography
            variant="caption"
            accessibilityLabel={`From ${days.before} to ${days.after} days of runway`}
          >
            {days.before} → {days.after} days of runway
          </Typography>
        </View>
      ) : (
        <Typography variant="heading">
          {hidden
            ? "Runway hidden"
            : capital === undefined
              ? "Add a balance on Home"
              : !burn
                ? "No monthly commitments"
                : "Amount out of range"}
        </Typography>
      )}
      <View className="flex-row flex-wrap gap-gap">
        <View className="min-w-0 grow basis-32 gap-gap rounded-inner bg-surface p-3">
          <Typography variant="caption">Cash after purchase</Typography>
          {hidden || remaining === undefined ? (
            <Typography
              accessibilityLabel={
                hidden ? "Balance hidden" : "Balance unavailable"
              }
            >
              {hidden ? "••••" : "—"}
            </Typography>
          ) : Number.isSafeInteger(remaining) ? (
            <PriceTag
              cents={remaining}
              tone={remaining < 0 ? "outflow" : "default"}
              variant="label"
            />
          ) : (
            <Typography>Amount out of range</Typography>
          )}
        </View>
        <View className="min-w-0 grow basis-32 gap-gap rounded-inner bg-surface p-3">
          <Typography variant="caption">Invoice needed</Typography>
          <PriceTag cents={invoiceNeeded(total)} variant="label" />
        </View>
      </View>
    </View>
  );
}
