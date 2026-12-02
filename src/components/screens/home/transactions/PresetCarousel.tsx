import { Pressable } from "react-native";
import type { TransactionPreset } from "@/src/components/data/schema";
import { Carousel } from "@/src/components/ui/Carousel";
import { Typography } from "@/src/components/ui/Typography";
import { TransactionIcon } from "@/src/components/base/transactions/TransactionIcon";

export function PresetCarousel({
  presets,
  action,
  onPick,
}: {
  presets: readonly TransactionPreset[];
  action: "Use" | "Edit";
  onPick: (preset: TransactionPreset) => void;
}) {
  return (
    <Carousel
      accessibilityLabel="Transaction presets"
      data={presets}
      keyExtractor={(preset) => preset.id}
      renderItem={({ item }) => (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${action} ${item.name}`}
          className="flex-row items-center gap-gap rounded-inner bg-text/10 pr-3 active:opacity-75"
          onPress={() => onPick(item)}
        >
          <TransactionIcon name={item.icon} inflow={item.isInflow} />
          <Typography variant="label">{item.name}</Typography>
        </Pressable>
      )}
    />
  );
}
