import { useState } from "react";
import { operationKey } from "@/src/components/data/capital";
import { View } from "react-native";
import { Button } from "@/src/components/ui/Button";
import { Input } from "@/src/components/ui/Input";
import { Typography } from "@/src/components/ui/Typography";
import { parseCapital } from "@/src/lib/money";
import { addItem, invoiceNeeded } from "./purchaseDraft";

export function PurchaseItemForm({
  total,
  onAdded,
}: {
  total: number;
  onAdded: () => void;
}) {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const cents = parseCapital(price);
  const tooLarge =
    cents !== null && !Number.isSafeInteger(invoiceNeeded(total + cents));
  const valid = !!name.trim() && cents !== null && cents > 0 && !tooLarge;
  return (
    <View className="gap-gap">
      <View className="flex-row flex-wrap gap-gap">
        <View className="grow basis-36">
          <Input
            pill
            label="Item name"
            placeholder="e.g. Headphones"
            value={name}
            onChangeText={setName}
          />
        </View>
        <View className="grow basis-24">
          <Input
            pill
            label="Price (MAD)"
            placeholder="e.g. 500.00"
            keyboardType="decimal-pad"
            value={price}
            onChangeText={setPrice}
          />
        </View>
      </View>
      {tooLarge && (
        <Typography accessibilityRole="alert">Amount is too large.</Typography>
      )}
      <Button
        pill
        secondary
        fullWidth
        label="Add to preview"
        disabled={!valid}
        onPress={() => {
          if (!valid) return;
          addItem(name.trim(), cents, operationKey());
          onAdded();
        }}
      />
    </View>
  );
}
