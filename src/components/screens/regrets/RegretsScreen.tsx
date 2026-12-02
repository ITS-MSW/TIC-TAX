import { useState, useSyncExternalStore } from "react";
import { router } from "expo-router";
import { ScrollView } from "react-native";
import {
  canEditCapital,
  recordTransaction,
  useCapital,
} from "@/src/components/data/capital";
import { LedgerPage } from "@/src/components/layout/LedgerPage";
import { Button } from "@/src/components/ui/Button";
import { ArrowLeftIcon } from "phosphor-react-native/src/icons/ArrowLeft";
import { SafeAreaView } from "react-native-safe-area-context";
import { Typography } from "@/src/components/ui/Typography";
import { monthlyBurn } from "@/src/lib/runway";
import { PurchaseReceipt } from "./PurchaseReceipt";
import { AddItemSheet } from "./AddItemSheet";
import {
  executeDraft,
  getDraft,
  removeItem,
  subscribeDraft,
} from "./purchaseDraft";

const returnToRunway = () => router.dismissTo("/runway");

export default function RegretsScreen() {
  const { data, scenario } = useCapital();
  const items = useSyncExternalStore(subscribeDraft, getDraft, getDraft);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const total = items.reduce((sum, item) => sum + item.cents, 0);
  const canRecord = canEditCapital(scenario) && items.length > 0 && !saving;

  function execute() {
    if (!canRecord) return;
    setSaving(true);
    const result = executeDraft(items, (item) =>
      recordTransaction({
        name: item.name,
        amountCents: -item.cents,
        category: "Sandbox",
        icon: "General",
      }),
    );
    setSaving(false);
    if (!result) return;
    if (result.failedItem) {
      setError(
        `Couldn’t record ${result.failedItem.name}. Retry the remaining items.`,
      );
    } else {
      returnToRunway();
    }
  }

  return (
    <LedgerPage>
      <SafeAreaView edges={["bottom"]} style={{ flex: 1 }}>
        <ScrollView contentContainerClassName="gap-gap p-page">
          <Button
            pill
            secondary
            isIconOnly
            icon={ArrowLeftIcon}
            accessibilityLabel="Back to Runway"
            onPress={returnToRunway}
          />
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
                  removeItem(id);
                  setError("");
                }}
              />
              <Button
                pill
                fullWidth
                secondary={!!items.length}
                label="Add item"
                onPress={() => {
                  setError("");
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
      </SafeAreaView>
      <AddItemSheet open={open} total={total} onClose={() => setOpen(false)} />
    </LedgerPage>
  );
}
