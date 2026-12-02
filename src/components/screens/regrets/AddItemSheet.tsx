import { useState } from "react";
import { Button } from "@/src/components/ui/Button";
import { Input } from "@/src/components/ui/Input";
import { Sheet } from "@/src/components/ui/Sheet";
import { Typography } from "@/src/components/ui/Typography";
import { parseCapital } from "@/src/lib/money";
import { invoiceNeeded } from "./PurchaseReceipt";
import { addItem } from "./purchaseDraft";

export function AddItemSheet({
  open,
  total,
  onClose,
}: {
  open: boolean;
  total: number;
  onClose: () => void;
}) {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const cents = parseCapital(price);
  const tooLarge =
    cents !== null && !Number.isSafeInteger(invoiceNeeded(total + cents));
  const canAdd = !!name.trim() && cents !== null && cents > 0 && !tooLarge;
  function close() {
    setName("");
    setPrice("");
    onClose();
  }
  return (
    <Sheet title="Add item" visible={open} onClose={close}>
      <Input
        pill
        label="Item name"
        placeholder="e.g. Headphones"
        value={name}
        onChangeText={setName}
      />
      <Input
        pill
        label="Price (MAD)"
        placeholder="e.g. 500.00"
        keyboardType="decimal-pad"
        value={price}
        onChangeText={setPrice}
      />
      {tooLarge && (
        <Typography accessibilityRole="alert">Amount is too large.</Typography>
      )}
      <Button
        pill
        fullWidth
        label="Add to receipt"
        disabled={!canAdd}
        onPress={() => {
          if (!canAdd) return;
          addItem(name.trim(), cents);
          close();
        }}
      />
    </Sheet>
  );
}
