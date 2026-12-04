import { Platform, TextInput, type TextInputProps } from "react-native";
import { BottomSheetTextInput, useBottomSheetInternal } from "@gorhom/bottom-sheet";
import { withUniwind, useResolveClassNames } from "uniwind";
import { Field } from "./Field";
import { labelSize } from "./Typography";

const SheetInput = withUniwind(BottomSheetTextInput);

export function Input({
  label,
  editable = true,
  pill,
  ...props
}: TextInputProps & { label: string; placeholder: string; pill?: boolean }) {
  const inSheet = useBottomSheetInternal(true);
  // BottomSheetTextInput reads the native TextInput focus registry on blur,
  // which RN Web does not expose. A regular web input keeps sheet fields
  // interactive while native sheets retain their keyboard-aware behavior.
  const Control = Platform.OS !== "web" && inSheet ? SheetInput : TextInput;
  const { color, backgroundColor } = useResolveClassNames(
    "text-primary bg-transparent",
  );
  const placeholder = useResolveClassNames("text-edge");
  return (
    <Field label={label}>
      <Control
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
