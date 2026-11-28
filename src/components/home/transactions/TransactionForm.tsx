import { useState } from "react";
import { Pressable, View } from "react-native";
import type { TransactionPreset } from "../../data/schema";
import { capitalInputValue, parseCapital } from "@/src/lib/money";
import { Button } from "../../ui/Button";
import { Input } from "../../ui/Input";
import { Typography } from "../../ui/Typography";
import { TransactionIcon, transactionIcons } from "./TransactionIcon";

type Draft = Omit<TransactionPreset, "id">;
type Props = {
  initial?: TransactionPreset;
  presets?: readonly TransactionPreset[];
  onSave: (draft: Draft) => boolean;
  onRemove?: () => void;
};

export function TransactionForm({ initial, presets, onSave, onRemove }: Props) {
  const [name, setName] = useState(initial?.name ?? "");
  const [icon, setIcon] = useState(initial?.icon ?? "General");
  const [amount, setAmount] = useState(capitalInputValue(initial?.amountCents));
  const [error, setError] = useState(false);
  const cents = parseCapital(amount);
  const isEntry = presets !== undefined;
  const validAmount = cents !== null && cents > 0;
  const valid = !!name.trim() && (validAmount || (!isEntry && !amount.trim()));
  return (
    <>
      {!!presets?.length && (
        <View className="gap-gap">
          <Typography variant="label">Use a preset</Typography>
          <View className="flex-row flex-wrap gap-gap">
            {presets.map((preset) => (
              <Pressable
                key={preset.id}
                accessibilityRole="button"
                accessibilityLabel={`Use ${preset.name}`}
                className="flex-row items-center gap-gap rounded-inner bg-text/10 pr-3 active:opacity-75"
                onPress={() => {
                  setName(preset.name);
                  setIcon(preset.icon);
                  setAmount(capitalInputValue(preset.amountCents));
                  setError(false);
                }}
              >
                <TransactionIcon name={preset.icon} />
                <Typography variant="label">{preset.name}</Typography>
              </Pressable>
            ))}
          </View>
        </View>
      )}
      <Input
        placeholder="e.g. Coffee"
        label="Name"
        value={name}
        onChangeText={setName}
      />
      <Input
        placeholder="0.00"
        label={isEntry ? "Amount (MAD)" : "Usual amount (optional, MAD)"}
        keyboardType="decimal-pad"
        value={amount}
        onChangeText={setAmount}
      />
      <View className="gap-gap">
        <Typography variant="label">Icon</Typography>
        <View
          accessibilityRole="radiogroup"
          accessibilityLabel="Transaction icon"
          className="flex-row flex-wrap gap-gap"
        >
          {transactionIcons.map((key) => (
            <Pressable
              key={key}
              accessibilityRole="radio"
              accessibilityLabel={key}
              aria-checked={key === icon}
              onPress={() => setIcon(key)}
              className={`rounded-inner p-1 ${key === icon ? "bg-primary" : ""}`}
            >
              <TransactionIcon name={key} />
            </Pressable>
          ))}
        </View>
      </View>
      {error && (
        <Typography accessibilityRole="alert">
          Couldn’t save. Check the amount and try again.
        </Typography>
      )}
      <Button
        label={isEntry ? "Save transaction" : "Save preset"}
        fullWidth
        disabled={!valid}
        onPress={() =>
          setError(!onSave({ name: name.trim(), icon, amountCents: cents }))
        }
      />
      {onRemove && (
        <Button label="Remove preset" secondary fullWidth onPress={onRemove} />
      )}
    </>
  );
}
