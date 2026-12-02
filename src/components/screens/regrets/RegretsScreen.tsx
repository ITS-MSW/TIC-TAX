import { useRef, useState } from "react";
import { router } from "expo-router";
import { ScrollView } from "react-native";
import {
  canEditCapital,
  recordTransaction,
  useCapital,
} from "@/src/components/data/capital";
import { LedgerPage } from "@/src/components/layout/LedgerPage";
import { Button } from "@/src/components/ui/Button";
import { Input } from "@/src/components/ui/Input";
import { Sheet } from "@/src/components/ui/Sheet";
import { Typography } from "@/src/components/ui/Typography";
import { parseCapital } from "@/src/lib/money";
import { monthlyBurn } from "@/src/lib/runway";
import {
  invoiceNeeded,
  PurchaseReceipt,
  type PurchaseItem,
} from "./PurchaseReceipt";

export default function RegretsScreen() {
  const { data, scenario } = useCapital();
  const [items, setItems] = useState<PurchaseItem[]>([]);
  const nextId = useRef(1);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const total = items.reduce((sum, item) => sum + item.cents, 0);
  const cents = parseCapital(price);
  const tooLarge =
    cents !== null && !Number.isSafeInteger(invoiceNeeded(total + cents));
  const canAdd = !!name.trim() && cents !== null && cents > 0 && !tooLarge;
  const canRecord = canEditCapital(scenario) && items.length > 0 && !saving;

  function add() {
    if (!canAdd) return;
    const item = { id: nextId.current++, name: name.trim(), cents };
    setItems((draft) => [...draft, item]);
    setError("");
    setOpen(false);
  }

  function execute() {
    if (!canRecord) return;
    setSaving(true);
    let saved = 0;
    for (const item of items) {
      if (
        !recordTransaction({
          name: item.name,
          amountCents: -item.cents,
          category: "Sandbox",
          icon: "General",
        })
      )
        break;
      saved++;
    }
    setItems(items.slice(saved));
    setSaving(false);
    if (saved === items.length) {
      setError("");
      router.navigate("/runway");
    } else {
      setError(
        "Couldn’t record " + items[saved].name + ". Retry the remaining items.",
      );
    }
  }

  return (
    <LedgerPage>
      <ScrollView contentContainerClassName="gap-gap p-page">
        {scenario === "Loading" || scenario === "Error" ? (
          <Typography
            accessibilityRole={scenario === "Error" ? "alert" : "text"}
          >
            {scenario === "Error"
              ? "Couldn’t load your receipt."
              : "Loading receipt…"}
          </Typography>
        ) : (
          <>
            <PurchaseReceipt
              items={items}
              total={total}
              capital={data.dailyCapitalCents.at(-1)}
              burn={monthlyBurn(data.subscriptions)}
              onRemove={(id) => {
                setItems((draft) => draft.filter((item) => item.id !== id));
                setError("");
              }}
            />
            <Button
              pill
              fullWidth
              secondary={!!items.length}
              label="Add item"
              onPress={() => {
                setName("");
                setPrice("");
                setOpen(true);
              }}
            />
            {error && (
              <Typography accessibilityRole="alert">{error}</Typography>
            )}
            {!!items.length && (
              <Button
                pill
                fullWidth
                label="Execute Trade"
                disabled={!canRecord}
                loading={saving}
                onPress={execute}
              />
            )}
          </>
        )}
      </ScrollView>
      <Sheet title="Add item" visible={open} onClose={() => setOpen(false)}>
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
          <Typography accessibilityRole="alert">
            Amount is too large.
          </Typography>
        )}
        <Button
          pill
          fullWidth
          label="Add to receipt"
          disabled={!canAdd}
          onPress={add}
        />
      </Sheet>
    </LedgerPage>
  );
}
