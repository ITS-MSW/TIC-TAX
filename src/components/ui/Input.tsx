import { TextInput, type TextInputProps } from "react-native";
import { useResolveClassNames } from "uniwind";
import { Field } from "./Field";
import { labelSize } from "./Typography";

export function Input({
  label,
  editable = true,
  pill,
  ...props
}: TextInputProps & { label: string; placeholder: string; pill?: boolean }) {
  const { color, backgroundColor } = useResolveClassNames(
    "text-primary bg-transparent",
  );
  const placeholder = useResolveClassNames("text-edge");
  return (
    <Field label={label}>
      <TextInput
        placeholderTextColor={placeholder.color}
        selectionColor={color}
        underlineColorAndroid={backgroundColor}
        hitSlop={4}
        {...props}
        accessibilityLabel={label}
        editable={editable}
        accessibilityState={{ disabled: !editable }}
        className={`min-h-control ${pill ? "rounded-full" : "rounded-inner"} bg-text/10 px-3 py-1 ${labelSize} text-text focus:bg-selection ${editable ? "" : "opacity-60"}`}
      />
    </Field>
  );
}
