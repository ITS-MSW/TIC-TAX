import { useState } from "react";
import { View } from "react-native";
import { RunwayChart } from "@/src/components/base/charts/RunwayChart";
import type { Subscription } from "@/src/components/data/schema";
import { useBalanceVisibility } from "@/src/components/data/currency";
import { PriceTag } from "@/src/components/ui/PriceTag";
import { SegmentedChoice } from "@/src/components/ui/SegmentedChoice";
import { Typography } from "@/src/components/ui/Typography";
import { daysPerMonth, runwayForecast } from "@/src/lib/runway";

const horizons = ["7d", "14d", "30d"] as const;

export function SurvivalClock({
  capital,
  burn,
  excluding,
}: {
  capital?: number;
  excluding?: Subscription;
  burn: number;
}) {
  const [choice, setChoice] = useState<string>(horizons[2]);
  const [hidden] = useBalanceVisibility();
  const horizon = parseInt(choice, 10);
  const monthlyCost = burn - (excluding?.monthlyCents ?? 0);
  const baseline =
    capital === undefined ? undefined : runwayForecast(capital, burn, horizon);
  const preview =
    excluding && capital !== undefined
      ? runwayForecast(capital, monthlyCost, horizon)
      : undefined;
  const forecast = preview ?? baseline;
  const days = forecast && Math.round(forecast.daysCovered);
  const short = (forecast?.remainingCents ?? 0) < 0;
  return (
    <View className="gap-gap p-page">
      <View className="items-center gap-gap">
        <Typography variant="caption">Runway</Typography>
        <Typography
          variant="amount"
          accessibilityRole="header"
          accessibilityLabel={
            hidden
              ? "Runway hidden"
              : days === Infinity
                ? "Unlimited runway"
                : undefined
          }
        >
          {hidden ? (
            "••••"
          ) : days == null ? (
            "—"
          ) : days === Infinity ? (
            "∞"
          ) : (
            <>
              {days}
              <Typography variant="body">
                {" "}
                {days === 1 ? "day" : "days"} covered
              </Typography>
            </>
          )}
        </Typography>
        <PriceTag
          cents={Math.round(monthlyCost / daysPerMonth)}
          variant="caption"
          suffix={
            excluding
              ? ` / day without ${excluding.name}`
              : " / day at current burn"
          }
        />
      </View>
      {!hidden &&
        (capital === undefined || !forecast || !baseline ? (
          <Typography variant="caption">Add a balance on Home</Typography>
        ) : (
          <>
            <View className="flex-row flex-wrap items-center justify-between gap-gap pt-3">
              <Typography variant="label">Can I cover</Typography>
              <SegmentedChoice
                compact
                label="Planning horizon"
                options={horizons}
                value={choice}
                onChange={setChoice}
              />
            </View>
            <RunwayChart
              capital={capital}
              horizon={horizon}
              baseline={baseline}
              preview={preview}
            />
            <View
              accessibilityLiveRegion="polite"
              className={`gap-gap rounded-outer p-4 ${short ? "bg-outflow/10" : "bg-inflow/10"}`}
            >
              <Typography variant="caption">
                {short ? "Gap to cover" : "Projected balance on"} day {horizon}
              </Typography>
              <PriceTag
                cents={Math.abs(forecast.remainingCents)}
                variant="heading"
                tone={short ? "outflow" : "inflow"}
              />
            </View>
          </>
        ))}
    </View>
  );
}
