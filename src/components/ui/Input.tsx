import { TextInput, View, type TextInputProps } from "react-native";
import { Typography } from "./Typography";

export function Input({
  label,
  editable = true,
  ...props
}: TextInputProps & { label: string }) {
  return (
    <View className="gap-2">
      <Typography variant="label" aria-hidden>
        {label}
      </Typography>
      <TextInput
        {...props}
        accessibilityLabel={label}
        editable={editable}
        accessibilityState={{ disabled: !editable }}
        className={`min-h-control rounded-control border border-edge bg-surface px-3 py-2 text-body text-ink focus:border-accent ${editable ? "" : "opacity-60"}`}
      />
    </View>
  );
}
