import { Text, View } from "react-native";
import { RunwayCoverage } from "@/src/components/base/charts/RunwayCoverage";
import { useBalanceVisibility } from "@/src/components/data/currency";
import { PriceTag } from "@/src/components/ui/PriceTag";
import { Typography } from "@/src/components/ui/Typography";
import { runwayForecast } from "@/src/lib/runway";

export function SurvivalClock({
  capital,
  burn,
}: {
  capital: number | undefined;
  burn: number;
}) {
  const [hidden] = useBalanceVisibility();
  const { months, parts } = runwayForecast(capital, burn);
  const critical = months !== null && months < 2;
  return (
    <>
      <View className="gap-gap p-page">
        <View className="items-center gap-gap pb-page">
          <Typography variant="caption">Survival Clock</Typography>
          <Typography
            variant="amount"
            accessibilityRole="header"
            style={{ textAlign: "center" }}
            accessibilityLabel={
              hidden
                ? "Runway hidden"
                : months === Infinity
                  ? "Unlimited runway"
                  : parts
                      .map(({ value, unit }) => `${value} ${unit}`)
                      .join(" ") || "Runway unavailable"
            }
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
        {!hidden && months !== null && (
          <RunwayCoverage months={months} critical={critical} />
        )}
      </View>
      <View className="flex-row gap-gap pb-page">
        <View className="flex-1 gap-gap rounded-outer bg-surface p-4">
          <Typography variant="caption">Available capital</Typography>
          {hidden || capital === undefined ? (
            <Typography
              accessibilityLabel={hidden ? "Balance hidden" : "No balance yet"}
            >
              {hidden ? "••••" : "—"}
            </Typography>
          ) : (
            <PriceTag cents={capital} variant="label" />
          )}
        </View>
        <View className="flex-1 gap-gap rounded-outer bg-surface p-4">
          <Typography variant="caption">Monthly burn</Typography>
          <PriceTag cents={burn} variant="label" />
        </View>
      </View>
    </>
  );
}
