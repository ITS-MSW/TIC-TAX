import { ActivityIndicator, Pressable, Text } from "react-native";
import { useResolveClassNames } from "uniwind";
import { bodySize } from "./Typography";

type Props = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  secondary?: boolean;
};

export function Button({
  label,
  onPress,
  disabled,
  loading,
  secondary,
}: Props) {
  const labelColor = secondary ? "text-text" : "text-foreground dark:text-text";
  const { color } = useResolveClassNames(labelColor);
  const unavailable = !!(disabled || loading);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: unavailable, busy: !!loading }}
      disabled={unavailable}
      onPress={onPress}
      className={`min-h-control flex-row items-center justify-center gap-gap rounded-inner px-4 py-2 active:opacity-75 ${secondary ? "border border-edge bg-surface" : "bg-primary"} ${unavailable ? "opacity-60" : ""}`}
    >
      {loading && (
        <ActivityIndicator size="small" color={color} />
      )}
      <Text className={`${bodySize} font-semibold ${labelColor}`}>
        {label}
      </Text>
    </Pressable>
  );
}
