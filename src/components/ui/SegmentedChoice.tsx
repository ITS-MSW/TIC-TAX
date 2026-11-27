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
          onPress={() => onChange(option)}
          className={`min-h-control flex-1 items-center justify-center rounded-inner border p-2 active:opacity-75 ${option === value ? "border-primary bg-selection" : "border-edge bg-surface"}`}
        >
          <Typography variant="label">{option}</Typography>
        </Pressable>
      ))}
    </View>
  );
}
