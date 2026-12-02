import { useRef, useState, type ComponentRef } from "react";
import { Keyboard, Pressable, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  withTiming,
} from "react-native-reanimated";
import { Popover, popoverDuration } from "./Popover";
import { CaretDownIcon } from "phosphor-react-native/src/icons/CaretDown";
import { CheckIcon } from "phosphor-react-native/src/icons/Check";
import { Field } from "./Field";
import { Icon } from "./Icon";
import { Typography } from "./Typography";

const rowHeight = 44;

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
  const anchor = useRef<ComponentRef<typeof View>>(null);
  const [open, setOpen] = useState(false);
  const unavailable = disabled || options.length === 0;
  const expanded = open && !unavailable;
  const caret = useAnimatedStyle(() => ({
    transform: [
      {
        rotate: withTiming(expanded ? "180deg" : "0deg", {
          duration: popoverDuration,
        }),
      },
    ],
  }));
  return (
    <Field label={label}>
      <Pressable
        ref={anchor}
        accessibilityRole="combobox"
        accessibilityLabel={label}
        accessibilityValue={{ text: value }}
        accessibilityState={{ expanded, disabled: unavailable }}
        disabled={unavailable}
        hitSlop={4}
        onPress={() => {
          Keyboard.dismiss();
          setOpen(true);
        }}
        className={`min-h-control flex-row items-center justify-between gap-gap rounded-inner bg-text/10 ps-3 pe-2 focus:bg-selection active:opacity-75 ${unavailable ? "opacity-60" : ""}`}
      >
        <Typography variant="label">{value}</Typography>
        <Animated.View style={caret}>
          <Icon glyph={CaretDownIcon} size={16} />
        </Animated.View>
      </Pressable>
      <Popover
        anchor={anchor}
        visible={expanded}
        label={label}
        role="radiogroup"
        estimatedHeight={options.length * rowHeight}
        onClose={() => setOpen(false)}
      >
        {options.map((option) => (
          <Pressable
            key={option}
            accessibilityRole="radio"
            accessibilityLabel={option}
            accessibilityState={{ checked: option === value }}
            onPress={() => {
              setOpen(false);
              onChange(option);
            }}
            style={{ minHeight: rowHeight }}
            className={`flex-row items-center justify-between gap-gap px-3 focus:bg-selection active:opacity-75 ${option === value ? "bg-selection" : ""}`}
          >
            <Typography variant="label">{option}</Typography>
            {option === value && <Icon glyph={CheckIcon} size={18} />}
          </Pressable>
        ))}
      </Popover>
    </Field>
  );
}
