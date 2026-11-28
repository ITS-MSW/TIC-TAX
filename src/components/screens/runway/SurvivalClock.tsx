import { Text, View } from "react-native";
import { RunwayChart } from "@/src/components/base/charts/RunwayChart";
import type { Subscription } from "@/src/components/data/schema";
import { useBalanceVisibility } from "@/src/components/data/currency";
import { PriceTag } from "@/src/components/ui/PriceTag";
import { Typography } from "@/src/components/ui/Typography";
import { runwayForecast } from "@/src/lib/runway";

export function SurvivalClock({
  balances,
  excluding,
  burn,
}: {
  balances: readonly number[];
  excluding?: Subscription;
  burn: number;
}) {
  const [hidden] = useBalanceVisibility();
  const capital = balances.at(-1);
  const { months, parts, label } = runwayForecast(capital, burn);
  const preview = excluding
    ? runwayForecast(capital, burn - excluding.monthlyCents)
    : undefined;
  const critical = months !== null && months < 2;
  return (
    <>
      <View className="gap-gap p-page">
        <View className="items-center gap-gap">
          <Typography variant="caption">Survival Clock</Typography>
          <Typography
            variant="amount"
            accessibilityRole="header"
            style={{ textAlign: "center" }}
            accessibilityLabel={hidden ? "Runway hidden" : label}
          >
            {hidden
              ? "••••"
              : months === Infinity
                ? "∞"
                : months === null
                  ? "—"
                  : parts.map(({ value, unit }, index) => (
                      <Text key={unit}>
                        {index > 0 ? " " : ""}
                        {value}
                        <Typography variant="body"> {unit}</Typography>
                      </Text>
                    ))}
          </Typography>
          <PriceTag cents={burn} variant="caption" suffix=" per month" />
          {!hidden && (critical || months === null || months === Infinity) && (
            <Typography variant="label" tone={critical ? "outflow" : "default"}>
              {critical
                ? "Critical · under 2 months"
                : months === null
                  ? "Add a balance on Home"
                  : "No monthly commitments"}
            </Typography>
          )}
        </View>
      </View>
      {!hidden && months !== null && (
        <RunwayChart
          balances={balances}
          months={months}
          comparison={preview?.months ?? undefined}
        />
      )}
      {!hidden && excluding && preview?.months != null && (
        <View className="items-center px-page py-gap">
          <Typography accessibilityLiveRegion="polite" variant="label">
            Without {excluding.name} · {preview.label}
          </Typography>
        </View>
      )}
    </>
  );
}
