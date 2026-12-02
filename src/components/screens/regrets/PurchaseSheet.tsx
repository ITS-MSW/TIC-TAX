import { useState, useSyncExternalStore } from "react";
import { Keyboard, useWindowDimensions, View } from "react-native";
import {
  canEditCapital,
  recordTransaction,
  useCapital,
} from "@/src/components/data/capital";
import { Button } from "@/src/components/ui/Button";
import { PriceTag } from "@/src/components/ui/PriceTag";
import { Sheet } from "@/src/components/ui/Sheet";
import { Typography } from "@/src/components/ui/Typography";
import { monthlyBurn } from "@/src/lib/runway";
import { spendable } from "@/src/components/data/ledger/taxes";
import { PurchaseImpact } from "./PurchaseImpact";
import { PurchaseItems } from "./PurchaseItems";
import { TaxRateChoice } from "@/src/components/ui/TaxRateChoice";
import {
  executeDraft,
  invoiceNeeded,
  getAssumedRate,
  setAssumedRate,
  getDraft,
  removeItem,
  subscribeDraft,
} from "./purchaseDraft";

export function PurchaseSheet({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const { data, scenario } = useCapital();
  const { height } = useWindowDimensions();
  const items = useSyncExternalStore(subscribeDraft, getDraft, getDraft);
  const total = items.reduce((sum, item) => sum + item.cents, 0);
  const [error, setError] = useState("");
  const [adding, setAdding] = useState(false);
  const editing = adding || items.length === 0;
  const unavailable = scenario === "Loading" || scenario === "Error";
  const rate = useSyncExternalStore(
    subscribeDraft,
    getAssumedRate,
    getAssumedRate,
  );
  const canRecord =
    !unavailable &&
    canEditCapital(scenario) &&
    !editing &&
    Number.isSafeInteger(invoiceNeeded(total, rate));
  function close() {
    Keyboard.dismiss();
    setAdding(false);
    setError("");
    onClose();
  }
  function execute() {
    if (!canRecord) return;
    const result = executeDraft(items, (item) =>
      recordTransaction(
        {
          name: item.name,
          amountCents: -item.cents,
          category: "Sandbox",
          icon: "General",
        },
        item.key,
      ),
    );
    if (!result) return;
    if (result.failedItem)
      setError(
        `Couldn’t record ${result.failedItem.name}. Retry the remaining items.`,
      );
    else close();
  }
  return (
    <Sheet
      visible={visible}
      preferredHeight={Math.min(480, height * 0.72)}
      onClose={close}
      title="Preview purchase"
      footer={
        !unavailable && (
          <>
            <View className="flex-row flex-wrap items-center justify-between gap-gap">
              <Typography variant="caption">Total</Typography>
              <PriceTag variant="heading" cents={total} />
            </View>
            {!!error && (
              <Typography accessibilityRole="alert">{error}</Typography>
            )}
            <Button
              pill
              fullWidth
              label="Execute Trade"
              disabled={!canRecord}
              onPress={execute}
            />
          </>
        )
      }
    >
      {unavailable ? (
        <Typography accessibilityRole={scenario === "Error" ? "alert" : "text"}>
          {scenario === "Error"
            ? "Couldn’t load your preview."
            : "Loading preview…"}
        </Typography>
      ) : (
        <>
          {!editing && (
            <PurchaseImpact
              capital={spendable(data)}
              burn={monthlyBurn(data.subscriptions)}
              total={total}
              rate={rate}
            />
          )}
          <PurchaseItems
            editing={editing}
            onEdit={() => setAdding(true)}
            onFinish={() => {
              Keyboard.dismiss();
              setError("");
              setAdding(false);
            }}
            items={items}
            total={total}
            onRemove={(id) => {
              removeItem(id);
              setError("");
            }}
          />
          {!editing && (
            <TaxRateChoice
              label="Assumed future inflow rate"
              value={rate}
              onChange={setAssumedRate}
            />
          )}
        </>
      )}
    </Sheet>
  );
}
