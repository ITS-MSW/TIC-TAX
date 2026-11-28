import { useState } from "react";
import { ActivityIndicator, FlatList, Pressable, View } from "react-native";
import { TrashIcon } from "phosphor-react-native/src/icons/Trash";
import { useCSSVariable } from "uniwind";
import { TransactionIcon } from "@/src/components/base/transactions/TransactionIcon";
import {
  canEditCapital,
  removeSubscription,
  useCapital,
} from "@/src/components/data/capital";
import type { Subscription } from "@/src/components/data/schema";
import { LedgerPage } from "@/src/components/layout/LedgerPage";
import { Button } from "@/src/components/ui/Button";
import { PriceTag } from "@/src/components/ui/PriceTag";
import { Sheet } from "@/src/components/ui/Sheet";
import { Typography } from "@/src/components/ui/Typography";
import { monthlyBurn } from "@/src/lib/runway";
import { SurvivalClock } from "./SurvivalClock";
import { SubscriptionForm } from "./SubscriptionForm";

export default function RunwayScreen() {
  const { data, scenario } = useCapital();
  const [previewId, setPreviewId] = useState<string | null>(null);
  const excluding = data.subscriptions.find((item) => item.id === previewId);
  const [sheet, setSheet] = useState<"add" | Subscription>("add");
  const [visible, setVisible] = useState(false);
  const ink = useCSSVariable("--color-text");
  const editable = canEditCapital(scenario);
  const close = () => setVisible(false);
  function openSheet(content: "add" | Subscription) {
    setSheet(content);
    setVisible(true);
  }
  const removing = typeof sheet === "object" ? sheet : null;

  return (
    <LedgerPage>
      {scenario === "Loading" || scenario === "Error" ? (
        <View className="flex-1 items-center justify-center px-page">
          {scenario === "Loading" ? (
            <ActivityIndicator
              accessibilityLabel="Loading runway"
              color={ink?.toString()}
            />
          ) : (
            <Typography accessibilityRole="alert">
              Couldn’t load your runway.
            </Typography>
          )}
        </View>
      ) : (
        <FlatList
          data={data.subscriptions}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerClassName="pb-page"
          ListHeaderComponent={
            <>
              <SurvivalClock
                balances={data.dailyCapitalCents}
                excluding={excluding}
                burn={monthlyBurn(data.subscriptions)}
              />
              <View className="px-page py-3">
                <Button
                  fullWidth
                  label="Add subscription"
                  disabled={!editable}
                  onPress={() => openSheet("add")}
                />
              </View>
              <View className="mx-2 flex-row items-center justify-between gap-gap rounded-t-outer bg-surface px-3 py-gap">
                <Typography variant="caption" accessibilityRole="header">
                  Subscriptions · {data.subscriptions.length}
                </Typography>
                {!!data.subscriptions.length && (
                  <Typography variant="caption">Tap to preview</Typography>
                )}
              </View>
            </>
          }
          renderItem={({ item }) => (
            <View className="mx-2 flex-row items-center gap-gap bg-surface px-3 py-1">
              <Pressable
                accessibilityRole="button"
                accessibilityHint="Preview runway without this subscription"
                accessibilityState={{ selected: excluding?.id === item.id }}
                onPress={() =>
                  setPreviewId(excluding?.id === item.id ? null : item.id)
                }
                disabled={!editable}
                onLongPress={() => openSheet(item)}
                className={`flex-1 flex-row items-center gap-gap rounded-inner active:opacity-75 ${excluding?.id === item.id ? "bg-selection" : ""}`}
              >
                <TransactionIcon name={item.name} />
                <View className="flex-1">
                  <Typography numberOfLines={2}>{item.name}</Typography>
                </View>
                <PriceTag cents={item.monthlyCents} variant="label" />
              </Pressable>
              <Button
                isIconOnly
                secondary
                icon={TrashIcon}
                accessibilityLabel={`Remove ${item.name}`}
                disabled={!editable}
                onPress={() => openSheet(item)}
              />
            </View>
          )}
          ListEmptyComponent={
            <View className="mx-2 bg-surface px-3 py-gap">
              <Typography variant="caption">No subscriptions yet</Typography>
            </View>
          }
          ListFooterComponent={
            <View className="mx-2 h-gap rounded-b-outer bg-surface" />
          }
        />
      )}
      <Sheet
        visible={visible}
        title={removing ? "Remove subscription?" : "Add subscription"}
        onClose={close}
      >
        {sheet === "add" && <SubscriptionForm onSaved={close} />}
        {removing && (
          <>
            <Typography>
              Remove {removing.name} from your monthly commitments?
            </Typography>
            <Button
              fullWidth
              label="Remove subscription"
              onPress={() => {
                if (previewId === removing.id) setPreviewId(null);
                removeSubscription(removing.id);
                close();
              }}
            />
            <Button fullWidth secondary label="Cancel" onPress={close} />
          </>
        )}
      </Sheet>
    </LedgerPage>
  );
}
