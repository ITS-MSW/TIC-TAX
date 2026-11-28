import { useState } from "react";
import { Pressable, View } from "react-native";
import type { TransactionPreset } from "@/src/components/data/schema";
import { capitalInputValue, parseCapital } from "@/src/lib/money";
import { Button } from "@/src/components/ui/Button";
import { SegmentedChoice } from "@/src/components/ui/SegmentedChoice";
import { Input } from "@/src/components/ui/Input";
import { Typography } from "@/src/components/ui/Typography";
import { Carousel } from "@/src/components/ui/Carousel";
import { PresetCarousel } from "./PresetCarousel";
import { TransactionIcon, transactionIcons } from "./TransactionIcon";

type Draft = Omit<TransactionPreset, "id">;
type Props = {
  inflowEntry: boolean;
  initial?: TransactionPreset;
  presets?: readonly TransactionPreset[];
  onSave: (draft: Draft) => boolean;
  onRemove?: () => void;
};

export function TransactionForm({
  initial,
  inflowEntry,
  presets,
  onSave,
  onRemove,
}: Props) {
  const [name, setName] = useState(
    initial?.name ?? (inflowEntry ? "Client work" : ""),
  );
  const [icon, setIcon] = useState(
    initial?.isInflow ? "General" : (initial?.icon ?? "General"),
  );
  const [amount, setAmount] = useState(capitalInputValue(initial?.amountCents));
  const [isInflow, setIsInflow] = useState(initial?.isInflow ?? inflowEntry);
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
          <PresetCarousel
            presets={presets}
            action="Use"
            onPick={(preset) => {
              setName(preset.name);
              setIcon(preset.icon);
              setAmount(capitalInputValue(preset.amountCents));
              setError(false);
            }}
          />
        </View>
      )}
      {!isEntry && (
        <SegmentedChoice
          label="Preset direction"
          options={["Inflow", "Outflow"]}
          value={isInflow ? "Inflow" : "Outflow"}
          onChange={(value) => setIsInflow(value === "Inflow")}
        />
      )}
      <Input
        placeholder={isInflow ? "e.g. Client work" : "e.g. Coffee"}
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
      {!isInflow && (
        <View className="gap-gap">
          <Typography variant="label">Icon</Typography>
          <Carousel
            accessibilityRole="radiogroup"
            accessibilityLabel="Transaction icon"
            data={transactionIcons}
            keyExtractor={(key) => key}
            extraData={icon}
            renderItem={({ item: key }) => (
              <Pressable
                accessibilityRole="radio"
                accessibilityLabel={key}
                aria-checked={key === icon}
                onPress={() => setIcon(key)}
                className={`rounded-inner p-1 ${key === icon ? "bg-primary" : ""}`}
              >
                <TransactionIcon name={key} />
              </Pressable>
            )}
          />
        </View>
      )}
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
          setError(
            !onSave({
              name: name.trim(),
              icon: isInflow ? "Work" : icon,
              amountCents: cents,
              isInflow,
            }),
          )
        }
      />
      {onRemove && (
        <Button label="Remove preset" secondary fullWidth onPress={onRemove} />
      )}
    </>
  );
}
