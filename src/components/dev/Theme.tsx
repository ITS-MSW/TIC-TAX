import { View } from "react-native";
import { useCSSVariable } from "uniwind";
import { Card } from "@/src/components/ui/Card";
import { Typography } from "@/src/components/ui/Typography";

const colors = [
  "primary",
  "secondary",
  "canvas",
  "surface",
  "text",
  "foreground",
  "edge",
  "selection",
  "backdrop",
  "tab-active",
  "inflow",
  "outflow",
];
const measurements = [
  ["--radius-outer", "h-10 w-14 rounded-tl-outer"],
  ["--radius-inner", "h-10 w-14 rounded-tl-inner"],
  ["--spacing-gap", "h-2 w-gap"],
  ["--spacing-page", "h-2 w-page"],
  ["--spacing-control", "h-2 w-control"],
];

export function Theme() {
  const values = useCSSVariable(colors.map((name) => `--color-${name}`));
  const sizes = useCSSVariable(measurements.map(([name]) => name));
  return (
    <View className="gap-gap">
      <Card>
        <Typography variant="heading">Palette</Typography>
        {colors.map((name, index) => (
          <View key={name} className="flex-row items-center gap-gap py-1">
            <View
              className="size-10 rounded-outer"
              style={{ backgroundColor: values[index]?.toString() }}
            />
            <View className="flex-1">
              <Typography variant="label">{name}</Typography>
              <Typography variant="caption" selectable>
                {values[index]}
              </Typography>
            </View>
          </View>
        ))}
      </Card>
      <Card>
        <Typography variant="heading">Shape & spacing</Typography>
        {measurements.map(([name, shape], index) => (
          <View
            key={name}
            className="flex-row flex-wrap items-center justify-between gap-gap"
          >
            <View className="w-16">
              <View className={`bg-primary ${shape}`} />
            </View>
            <View className="flex-1">
              <Typography>{name.slice(2)}</Typography>
            </View>
            <Typography variant="label">{sizes[index]}</Typography>
          </View>
        ))}
      </Card>
    </View>
  );
}
