import { View } from "react-native";
import { Typography } from "@/src/components/ui/Typography";

const horizon = [0, 1, 2, 3, 4, 5] as const;

export function RunwayCoverage({
  months,
  critical,
}: {
  months: number;
  critical: boolean;
}) {
  return (
    <View aria-hidden className="gap-gap">
      <View className="flex-row gap-gap">
        {horizon.map((month) => (
          <View
            key={month}
            className="h-2 flex-1 overflow-hidden rounded-inner bg-text/10"
          >
            <View
              className={critical ? "h-2 bg-outflow" : "h-2 bg-primary"}
              style={{
                width: `${Math.min(1, Math.max(0, months - month)) * 100}%`,
              }}
            />
          </View>
        ))}
      </View>
      <View className="flex-row justify-between">
        <Typography variant="caption">Today</Typography>
        <Typography variant="caption">{horizon.length} months</Typography>
      </View>
    </View>
  );
}
