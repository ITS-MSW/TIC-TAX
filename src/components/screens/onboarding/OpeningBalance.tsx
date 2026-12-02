import { useState } from "react";
import { Platform, TextInput, View } from "react-native";
import { ArrowRightIcon } from "phosphor-react-native/src/icons/ArrowRight";
import { Button } from "@/src/components/ui/Button";
import { Typography } from "@/src/components/ui/Typography";

export function OpeningBalance({
  value,
  error,
  busy,
  onChange,
  onSave,
}: {
  value: string;
  error: string;
  busy: boolean;
  onChange: (value: string) => void;
  onSave: () => void;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ gap: 20 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
          paddingHorizontal: 14,
          borderRadius: 16,
          backgroundColor: "#f5edf9",
          borderWidth: 2,
          borderColor: focused ? "#624279" : "#cfbddb",
        }}
      >
        <TextInput
          accessibilityLabel="Opening balance (MAD)"
          autoCorrect={false}
          keyboardType={
            Platform.OS === "ios" ? "numbers-and-punctuation" : "numeric"
          }
          returnKeyType="done"
          editable={!busy}
          placeholder="0.00"
          placeholderTextColor="#756783"
          underlineColorAndroid="transparent"
          selectionColor="#624279"
          style={{
            flex: 1,
            minHeight: 66,
            minWidth: 0,
            fontSize: 32,
            fontWeight: "600",
            color: "#392548",
          }}
          value={value}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onChangeText={onChange}
          onSubmitEditing={onSave}
        />
        <Typography variant="label" style={{ color: "#513760" }}>
          MAD
        </Typography>
      </View>
      {!!error && (
        <Typography accessibilityRole="alert" style={{ color: "#902444" }}>
          {error}
        </Typography>
      )}
      <Button
        large
        pill
        fullWidth
        label="Save balance"
        trailingIcon={ArrowRightIcon}
        loading={busy}
        onPress={onSave}
      />
    </View>
  );
}
