import { useState } from "react";
import { ActivityIndicator, FlatList, Pressable, View } from "react-native";
import { PlusIcon } from "phosphor-react-native/src/icons/Plus";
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
          contentContainerClassName="px-2 pb-page"
          ListHeaderComponent={
            <>
              <SurvivalClock
                capital={data.dailyCapitalCents.at(-1)}
                burn={monthlyBurn(data.subscriptions)}
              />
              <View className="flex-row items-center justify-between gap-gap rounded-t-outer bg-surface px-3 py-gap">
                <Typography variant="caption" accessibilityRole="header">
                  Subscriptions · {data.subscriptions.length}
                </Typography>
                <Button
                  isIconOnly
                  secondary
                  icon={PlusIcon}
                  accessibilityLabel="Add subscription"
                  disabled={!editable}
                  onPress={() => openSheet("add")}
                />
              </View>
            </>
          }
          renderItem={({ item }) => (
            <View className="flex-row items-center gap-gap bg-surface px-3 py-1">
              <Pressable
                accessible={false}
                disabled={!editable}
                onLongPress={() => openSheet(item)}
                className="flex-1 flex-row items-center gap-gap"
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
            <View className="bg-surface px-3 py-gap">
              <Typography variant="caption">No subscriptions yet</Typography>
            </View>
          }
          ListFooterComponent={
            <View className="h-gap rounded-b-outer bg-surface" />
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
