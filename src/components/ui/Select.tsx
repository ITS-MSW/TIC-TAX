import {
  useCallback,
  useEffect,
  type ComponentRef,
  useRef,
  useState,
  type RefObject,
} from "react";
import {
  Keyboard,
  Modal,
  Pressable,
  ScrollView,
  View,
  type ViewStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useCSSVariable } from "uniwind";
import { CaretDownIcon } from "phosphor-react-native/src/icons/CaretDown";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  withTiming,
} from "react-native-reanimated";
import { useOverlayMotion } from "./useOverlayMotion";
import { CheckIcon } from "phosphor-react-native/src/icons/Check";
import { Field } from "./Field";
import { Icon } from "./Icon";
import { Typography } from "./Typography";

const popoverDuration = 140;

type Props = {
  label: string;
  options: readonly string[];
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
};

function Options({
  anchor,
  visible,
  label,
  options,
  value,
  onChange,
  onClose,
}: Omit<Props, "disabled"> & {
  visible: boolean;
  anchor: RefObject<ComponentRef<typeof View> | null>;
  onClose: () => void;
}) {
  const bounds = useRef<ComponentRef<typeof View>>(null);
  const [position, setPosition] = useState<ViewStyle>();
  const { mounted, progress } = useOverlayMotion(
    visible,
    popoverDuration,
    !!position,
  );
  const reduced = useReducedMotion();
  const direction = position?.bottom === undefined ? -1 : 1;
  const motion = useAnimatedStyle(() => ({
    opacity: progress.get(),
    transform: [
      { translateY: reduced ? 0 : direction * 6 * (1 - progress.get()) },
    ],
  }));
  const gap = useCSSVariable("--spacing-gap");
  const spacing = parseFloat(String(gap)) || 0;
  const rowHeight = 44;

  const place = useCallback(() => {
    bounds.current?.measureInWindow((originX, originY, width, height) => {
      anchor.current?.measureInWindow((x, y, triggerWidth, triggerHeight) => {
        const top = y - originY;
        const below = top + triggerHeight + spacing;
        const above = top - spacing;
        const openAbove =
          height - below < Math.min(options.length * rowHeight, above);
        const menuWidth = Math.min(width, triggerWidth);
        setPosition({
          left: Math.max(0, Math.min(x - originX, width - menuWidth)),
          width: menuWidth,
          ...(openAbove ? { bottom: height - above } : { top: below }),
          maxHeight: Math.max(0, openAbove ? above : height - below),
        });
      });
    });
  }, [anchor, options.length, spacing]);

  useEffect(() => {
    if (!mounted) return;
    const subscription = Keyboard.addListener("keyboardDidHide", place);
    return () => subscription.remove();
  }, [mounted, place]);

  if (!mounted) {
    if (position) setPosition(undefined);
    return null;
  }
  return (
    <Modal
      transparent
      visible
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <Pressable
        accessible={false}
        tabIndex={-1}
        onPress={onClose}
        className="absolute inset-0"
      />
      <SafeAreaView style={{ flex: 1 }} pointerEvents="box-none">
        <View
          ref={bounds}
          collapsable={false}
          onLayout={place}
          className="flex-1"
          pointerEvents="box-none"
        >
          {position && (
            <Animated.View
              pointerEvents={visible ? "auto" : "none"}
              accessibilityViewIsModal
              onAccessibilityEscape={onClose}
              style={[position, motion, { position: "absolute" }]}
            >
              <ScrollView
                accessibilityRole="radiogroup"
                accessibilityLabel={label}
                keyboardShouldPersistTaps="handled"
                bounces={false}
                className="rounded-inner bg-canvas"
                contentContainerClassName="overflow-hidden rounded-inner bg-text/10"
              >
                {options.map((option) => (
                  <Pressable
                    key={option}
                    accessibilityRole="radio"
                    accessibilityLabel={option}
                    accessibilityState={{ checked: option === value }}
                    onPress={() => onChange(option)}
                    style={{ minHeight: rowHeight }}
                    className={`flex-row items-center justify-between gap-gap px-3 focus:bg-selection active:opacity-75 ${option === value ? "bg-selection" : ""}`}
                  >
                    <Typography variant="label">{option}</Typography>
                    {option === value && <Icon glyph={CheckIcon} size={18} />}
                  </Pressable>
                ))}
              </ScrollView>
            </Animated.View>
          )}
        </View>
      </SafeAreaView>
    </Modal>
  );
}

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
      <Options
        visible={expanded}
        anchor={anchor}
        label={label}
        options={options}
        value={value}
        onClose={() => setOpen(false)}
        onChange={(option) => {
          setOpen(false);
          onChange(option);
        }}
      />
    </Field>
  );
}
