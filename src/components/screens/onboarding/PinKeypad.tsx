import { useState } from "react";
import { Pressable, TextInput, View } from "react-native";
import { FingerprintIcon } from "phosphor-react-native/src/icons/Fingerprint";
import { BackspaceIcon } from "phosphor-react-native/src/icons/Backspace";
import { Icon } from "@/src/components/ui/Icon";
import { Typography } from "@/src/components/ui/Typography";

const rows = ["123", "456", "789", " 0⌫"];

export function PinKeypad({
  value,
  disabled,
  error,
  onChange,
  onBiometric,
}: {
  value: string;
  disabled: boolean;
  error: string;
  onBiometric?: () => void;
  onChange: (digits: string) => void;
}) {
  const ink = "#fff5fa";
  const accent = "#624279";
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ gap: 10, flexGrow: 1 }}>
      <View
        className="flex-row justify-center"
        style={{ gap: 14, paddingVertical: 16 }}
      >
        {Array.from({ length: 6 }, (_, index) => (
          <View
            key={index}
            aria-hidden
            style={{
              width: 13,
              height: 13,
              borderRadius: 7,
              borderWidth: 2,
              backgroundColor: index < value.length ? accent : "transparent",
              borderColor: accent,
              opacity:
                index < value.length || (focused && index === value.length)
                  ? 1
                  : 0.55,
            }}
          />
        ))}
        <TextInput
          autoFocus
          accessibilityLabel="Six-digit PIN"
          accessibilityValue={{ text: `${value.length} of 6 digits entered` }}
          secureTextEntry
          caretHidden
          inputMode="none"
          showSoftInputOnFocus={false}
          autoComplete="off"
          importantForAutofill="no"
          autoCorrect={false}
          editable={!disabled}
          value={value}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onChangeText={(text) => onChange(text.replace(/\D/g, "").slice(0, 6))}
          style={{ position: "absolute", inset: 0, opacity: 0 }}
        />
      </View>
      {!!error && (
        <Typography
          accessibilityRole="alert"
          tone="outflow"
          style={{ textAlign: "center", color: "#902444" }}
        >
          {error}
        </Typography>
      )}
      <View style={{ gap: 10, marginTop: "auto" }}>
        {rows.map((row) => (
          <View key={row} className="flex-row" style={{ gap: 12 }}>
            {Array.from(row, (key) =>
              key === " " && !onBiometric ? (
                <View key={key} className="flex-1" />
              ) : (
                <Pressable
                  key={key}
                  accessibilityRole="button"
                  accessibilityLabel={
                    key === " " ? "Retry biometric unlock" : key === "⌫" ? "Delete digit" : key
                  }
                  disabled={disabled || (key === "⌫" && !value)}
                  onPress={
                    key === " " ? onBiometric : () =>
                      onChange(key === "⌫" ? value.slice(0, -1) : value + key)
                  }
                  style={({ pressed }) => ({
                    minHeight: 54,
                    backgroundColor: pressed
                      ? "#70517e"
                      : key === "⌫" || key === " "
                        ? "transparent"
                        : "#4b355c",
                  })}
                  className={`flex-1 items-center justify-center rounded-outer ${key === "⌫" && !value ? "opacity-40" : ""}`}
                >
                  {key === "⌫" || key === " " ? (
                    <Icon glyph={key === " " ? FingerprintIcon : BackspaceIcon} color="#513760" />
                  ) : (
                    <Typography
                      variant="pageHeading"
                      accessibilityRole="text"
                      style={{ fontSize: 24, color: ink }}
                    >
                      {key}
                    </Typography>
                  )}
                </Pressable>
              ),
            )}
          </View>
        ))}
      </View>
    </View>
  );
}
