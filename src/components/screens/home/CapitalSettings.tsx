import { useState } from "react";
import { Keyboard, Platform, View } from "react-native";
import { BiometricSetting } from "./BiometricSetting";
import { mirageEnabled, setCapital, operationKey } from "@/src/components/data/capital";
import { Typography } from "@/src/components/ui/Typography";
import { Button } from "@/src/components/ui/Button";
import { Input } from "@/src/components/ui/Input";
import { Sheet } from "@/src/components/ui/Sheet";
import { capitalInputValue, parseCapital } from "@/src/lib/money";
import {
  appearanceOptions,
  setAppearance,
  useAppearance,
  type AppearancePreference,
} from "@/src/components/data/appearance";
import { SegmentedChoice } from "@/src/components/ui/SegmentedChoice";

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
  const [edit, setEdit] = useState<{key:string;expected?:number}>();
  const [error, setError] = useState(false);
  const appearance = useAppearance();
  const value = draft ?? capitalInputValue(balance);
  const cents = parseCapital(value);
  function close() {
    Keyboard.dismiss();
    setDraft(null);
    setEdit(undefined);
    setError(false);
    onClose();
  }
  return (
    <Sheet size="regular" visible={visible} title="Settings" onClose={close}>
      <View className="gap-gap border-b border-edge pb-gap">
        <Typography variant="label">Appearance</Typography>
        <SegmentedChoice
          label="Appearance"
          options={appearanceOptions}
          value={appearance}
          onChange={(value) => setAppearance(value as AppearancePreference)}
        />
      </View>
      {visible && Platform.OS !== "web" && !mirageEnabled && <BiometricSetting />}
      <Input
        label="Capital balance (MAD)"
        placeholder="0.00"
        value={value}
        editable={editable}
        onChangeText={value=>{ if(!edit) setEdit({key:operationKey(),expected:balance}); setDraft(value); }}
        keyboardType={
          Platform.OS === "ios" ? "numbers-and-punctuation" : "numeric"
        }
      />
      {error && <Typography accessibilityRole="alert">Couldn’t save. Reopen settings to review the latest balance.</Typography>}
      <Button
        label="Save balance"
        fullWidth
        disabled={!editable || cents === null}
        onPress={() => {
          if (cents === null) return;
          if (!setCapital(cents, edit?.expected ?? balance, edit?.key)) { setError(true); return; }
          close();
        }}
      />
    </Sheet>
  );
}
