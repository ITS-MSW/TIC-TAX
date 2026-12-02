import { View } from "react-native";
import { RunwayDial } from "@/src/components/base/charts/RunwayDial";
import { PriceTag } from "@/src/components/ui/PriceTag";
import { Typography } from "@/src/components/ui/Typography";
import { daysPerMonth } from "@/src/lib/runway";

export function RunwayReadout({
  days,
  burn,
  hidden,
}: {
  days?: number;
  burn: number;
  hidden: boolean;
}) {
  return (
    <View className="items-center gap-gap">
      <Typography variant="caption">Current runway</Typography>
      {!hidden && days !== undefined ? (
        <RunwayDial days={days} />
      ) : (
        <Typography
          variant="amount"
          accessibilityRole="header"
          accessibilityLabel={hidden ? "Runway hidden" : "Runway unavailable"}
        >
          {hidden ? "••••" : "—"}
        </Typography>
      )}
      <PriceTag
        whole
        cents={burn / daysPerMonth}
        variant="caption"
        suffix=" / day including tax"
      />
    </View>
  );
}
