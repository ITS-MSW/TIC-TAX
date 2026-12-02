import { View } from "react-native";
import { PriceTag } from "@/src/components/ui/PriceTag";
import { Typography } from "@/src/components/ui/Typography";
import type { runwayForecast } from "@/src/lib/runway";

export function ForecastOutcome({
  label,
  forecast,
}: {
  label: string;
  forecast: ReturnType<typeof runwayForecast>;
}) {
  const gap = forecast.remainingCents < 0;
  return (
    <View className="flex-row flex-wrap items-center justify-between gap-x-gap">
      <View style={{ flexGrow: 1, flexBasis: 96 }}>
        <Typography variant="caption">{label}</Typography>
      </View>
      <PriceTag
        whole
        cents={Math.abs(forecast.remainingCents)}
        variant="heading"
        tone={gap ? "outflow" : "inflow"}
        suffix={gap ? " short" : " left"}
      />
    </View>
  );
}
