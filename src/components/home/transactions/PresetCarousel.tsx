import { Pressable } from "react-native";
import type { TransactionPreset } from "../../data/schema";
import { Carousel } from "../../ui/Carousel";
import { Typography } from "../../ui/Typography";
import { TransactionIcon } from "./TransactionIcon";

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
          <TransactionIcon name={item.icon} />
          <Typography variant="label">{item.name}</Typography>
        </Pressable>
      )}
    />
  );
}
