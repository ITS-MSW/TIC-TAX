import { useState } from "react";
import { router } from "expo-router";
import { Keyboard, Platform } from "react-native";
import { setCapital } from "../data/capital";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { Sheet } from "../ui/Sheet";
import { parseCapital } from "@/src/lib/money";

export function CapitalSettings({
  visible,
  balance,
  editable,
  onClose,
}: {
  visible: boolean;
  balance?: number;
  editable: boolean;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const value =
    draft ?? (balance === undefined ? "" : (balance / 100).toFixed(2));
  const cents = parseCapital(value);
  function close() {
    Keyboard.dismiss();
    setDraft(null);
    onClose();
  }
  return (
    <Sheet visible={visible} title="Settings" onClose={close}>
      <Input
        label="Capital balance (MAD)"
        value={value}
        editable={editable}
        onChangeText={setDraft}
        keyboardType={
          Platform.OS === "ios" ? "numbers-and-punctuation" : "numeric"
        }
      />
      <Button
        label="Save balance"
        fullWidth
        disabled={!editable || cents === null}
        onPress={() => {
          if (cents === null) return;
          setCapital(cents);
          close();
        }}
      />
      {__DEV__ && (
        <Button
          label="Components"
          secondary
          onPress={() => {
            close();
            router.push("/dev");
          }}
        />
      )}
    </Sheet>
  );
}
