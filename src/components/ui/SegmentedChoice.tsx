import { Pressable, View } from "react-native";
import { Typography } from "./Typography";

type Props = {
  compact?: boolean;
  label: string;
  options: readonly string[];
  value: string;
  onChange: (option: string) => void;
};

export function SegmentedChoice({
  label,
  options,
  value,
  onChange,
  compact,
}: Props) {
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      className="flex-row gap-gap"
    >
      {options.map((option) => (
        <Pressable
          key={option}
          accessibilityRole="radio"
          accessibilityLabel={option}
          aria-checked={option === value}
          hitSlop={compact ? { top: 9, bottom: 9, left: 4, right: 4 } : 4}
          onPress={() => onChange(option)}
          className={`${compact ? "" : "min-h-control flex-1"} py-1 items-center justify-center ${compact ? "rounded-full px-3" : "rounded-inner px-2"} active:opacity-75 ${option === value ? (compact ? "bg-primary" : "bg-selection") : "bg-text/10"}`}
        >
          <Typography
            variant="label"
            tone={compact && option === value ? "onPrimary" : "default"}
          >
            {option}
          </Typography>
        </Pressable>
      ))}
    </View>
  );
}
