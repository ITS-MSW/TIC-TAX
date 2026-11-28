import { useState } from "react";
import { Keyboard, Platform } from "react-native";
import { setCapital } from "@/src/components/data/capital";
import { Button } from "@/src/components/ui/Button";
import { Input } from "@/src/components/ui/Input";
import { Sheet } from "@/src/components/ui/Sheet";
import { capitalInputValue, parseCapital } from "@/src/lib/money";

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
  const value = draft ?? capitalInputValue(balance);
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
        placeholder="0.00"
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
    </Sheet>
  );
}
