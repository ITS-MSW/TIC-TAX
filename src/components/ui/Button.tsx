import type { Icon as PhosphorIcon } from "phosphor-react-native";
import { ActivityIndicator, Pressable, Text } from "react-native";
import { useResolveClassNames } from "uniwind";
import { Icon } from "./Icon";
import { labelSize } from "./Typography";

type Props = {
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  secondary?: boolean;
  fullWidth?: boolean;
  pill?: boolean;
} & (
  | { isIconOnly?: false; label: string; accessibilityLabel?: string }
  | { isIconOnly: true; icon: PhosphorIcon; accessibilityLabel: string }
);

export function Button(props: Props) {
  const { secondary, disabled, loading, fullWidth, onPress } = props;
  const labelColor = secondary ? "text-text" : "text-foreground dark:text-text";
  const { color } = useResolveClassNames(labelColor);
  const width = fullWidth ? "w-full" : props.isIconOnly ? "w-control" : "";
  const unavailable = !!(disabled || loading);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        props.isIconOnly
          ? props.accessibilityLabel
          : (props.accessibilityLabel ?? props.label)
      }
      accessibilityState={{ disabled: unavailable, busy: !!loading }}
      disabled={unavailable}
      hitSlop={4}
      onPress={onPress}
      className={`min-h-control self-start flex-row items-center justify-center gap-gap ${props.pill ? "rounded-full" : "rounded-inner"} active:opacity-75 ${width} ${props.isIconOnly ? "" : "px-3 py-1"} ${secondary ? "bg-text/10" : "bg-primary"} ${unavailable ? "opacity-60" : ""}`}
    >
      {loading && <ActivityIndicator size="small" color={color} />}
      {props.isIconOnly ? (
        !loading && (
          <Icon glyph={props.icon} color={color?.toString()} size={18} />
        )
      ) : (
        <Text className={`${labelSize} font-semibold ${labelColor}`}>
          {props.label}
        </Text>
      )}
    </Pressable>
  );
}
