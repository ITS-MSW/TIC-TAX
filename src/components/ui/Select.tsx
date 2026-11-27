import { useState } from "react";
import { Pressable, View } from "react-native";
import { CaretDownIcon } from "phosphor-react-native/src/icons/CaretDown";
import { CheckIcon } from "phosphor-react-native/src/icons/Check";
import { Icon } from "./Icon";
import { Typography } from "./Typography";

type Props = {
  label: string;
  options: readonly string[];
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
};

export function Select({
  label,
  options,
  value,
  onChange,
  disabled = false,
}: Props) {
  const [open, setOpen] = useState(false);
  const expanded = open && !disabled;
  return (
    <View className="gap-2">
      <Typography variant="label" aria-hidden>
        {label}
      </Typography>
      <Pressable
        accessibilityRole="combobox"
        accessibilityLabel={label}
        accessibilityValue={{ text: value }}
        accessibilityState={{ expanded, disabled }}
        disabled={disabled}
        onPress={() => setOpen(!open)}
        className={`min-h-control flex-row items-center justify-between rounded-control border border-edge bg-surface px-3 active:opacity-75 ${disabled ? "opacity-60" : ""}`}
      >
        <Typography>{value}</Typography>
        <Icon glyph={CaretDownIcon} size={16} />
      </Pressable>
      {expanded && (
        <View
          accessibilityRole="radiogroup"
          className="rounded-control border border-edge bg-surface"
        >
          {options.map((option) => (
            <Pressable
              key={option}
              accessibilityRole="radio"
              accessibilityLabel={option}
              accessibilityState={{ checked: option === value }}
              onPress={() => {
                onChange(option);
                setOpen(false);
              }}
              className="min-h-control flex-row items-center justify-between px-3 active:opacity-75"
            >
              <Typography>{option}</Typography>
              {option === value && <Icon glyph={CheckIcon} size={18} />}
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}
