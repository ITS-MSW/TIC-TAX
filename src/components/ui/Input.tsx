import { TextInput, type TextInputProps } from "react-native";
import { useCSSVariable } from "uniwind";
import { Field } from "./Field";

export function Input({
  label,
  editable = true,
  ...props
}: TextInputProps & { label: string }) {
  const primary = useCSSVariable("--color-primary");
  return (
    <Field label={label}>
      <TextInput
        selectionColor={primary?.toString()}
        {...props}
        accessibilityLabel={label}
        editable={editable}
        accessibilityState={{ disabled: !editable }}
        className={`min-h-control rounded-inner border border-edge bg-surface px-3 py-2 text-body text-ink focus:border-primary ${editable ? "" : "opacity-60"}`}
      />
    </Field>
  );
}
