import type { Icon as PhosphorIcon } from "phosphor-react-native";
import type { PropsWithChildren } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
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
  large?: boolean;
} & (
  | {
      isIconOnly?: false;
      label: string;
      leadingIcon?: PhosphorIcon;
      trailingIcon?: PhosphorIcon;
      accessibilityLabel?: string;
    }
  | { isIconOnly: true; icon: PhosphorIcon; accessibilityLabel: string }
);

export function Button(props: Props) {
  return <ButtonControl {...props} />;
}

function ButtonControl(props: Props & { inRow?: boolean }) {
  const { inRow } = props;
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
      style={props.large ? { minHeight: 52, paddingHorizontal: 24 } : undefined}
      className={`min-h-control ${inRow ? "min-w-0 flex-1 self-stretch" : "self-start"} flex-row items-center justify-center gap-gap ${props.pill ? "rounded-full" : "rounded-inner"} active:opacity-75 ${width} ${props.isIconOnly || props.large ? "" : inRow ? "py-1" : "px-3 py-1"} ${secondary ? "bg-text/10" : "bg-primary"} ${unavailable ? "opacity-60" : ""}`}
    >
      {loading && <ActivityIndicator size="small" color={color} />}
      {!props.isIconOnly && props.leadingIcon && !loading && (
        <Icon glyph={props.leadingIcon} color={color?.toString()} size={18} />
      )}
      {props.isIconOnly ? (
        !loading && (
          <Icon glyph={props.icon} color={color?.toString()} size={18} />
        )
      ) : (
        <Text
          className={`${labelSize} font-semibold ${labelColor} ${inRow ? "shrink text-center" : ""}`}
        >
          {props.label}
        </Text>
      )}
      {!props.isIconOnly && props.trailingIcon && !loading && (
        <Icon glyph={props.trailingIcon} color={color?.toString()} size={18} />
      )}
    </Pressable>
  );
}

Button.Row = function ButtonRow({ children }: PropsWithChildren) {
  return <View className="w-full flex-row items-stretch gap-gap">{children}</View>;
};

Button.RowItem = function ButtonRowItem(props: Props) {
  return <ButtonControl {...props} inRow />;
};
