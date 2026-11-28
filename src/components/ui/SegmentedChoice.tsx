import { Pressable, View } from "react-native";
import { Typography } from "./Typography";

type Props = {
  label: string;
  options: readonly string[];
  value: string;
  onChange: (option: string) => void;
};

export function SegmentedChoice({ label, options, value, onChange }: Props) {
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
          accessibilityState={{ checked: option === value }}
          hitSlop={4}
          onPress={() => onChange(option)}
          className={`min-h-control flex-1 items-center justify-center rounded-inner px-2 py-1 active:opacity-75 ${option === value ? "bg-selection" : "bg-text/10"}`}
        >
          <Typography variant="label">{option}</Typography>
        </Pressable>
      ))}
    </View>
  );
}
