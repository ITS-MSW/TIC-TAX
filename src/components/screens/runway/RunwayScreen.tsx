import { useState } from "react";
import { ActivityIndicator, FlatList, Pressable, View } from "react-native";
import { CalendarDotsIcon } from "phosphor-react-native/src/icons/CalendarDots";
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

type SheetContent =
  "add" | { action: "schedule" | "remove"; subscription: Subscription };

export default function RunwayScreen() {
  const { data, scenario } = useCapital();
  const [previewId, setPreviewId] = useState<string | null>(null);
  const excluding = data.subscriptions.find((item) => item.id === previewId);
  const burn = monthlyBurn(data.subscriptions);
  const largest = data.subscriptions.reduce<Subscription | undefined>(
    (highest, item) =>
      !highest || item.monthlyCents > highest.monthlyCents ? item : highest,
    undefined,
  );
  function togglePreview(id: string) {
    setPreviewId((current) => (current === id ? null : id));
  }
  const [sheet, setSheet] = useState<SheetContent>("add");
  const [visible, setVisible] = useState(false);
  const ink = useCSSVariable("--color-text");
  const editable = canEditCapital(scenario);
  const close = () => setVisible(false);
  function openSheet(content: SheetContent) {
    setSheet(content);
    setVisible(true);
  }
  const removing =
    sheet !== "add" && sheet.action === "remove" ? sheet.subscription : null;
  const scheduling =
    sheet !== "add" && sheet.action === "schedule"
      ? sheet.subscription
      : undefined;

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
                capital={data.dailyCapitalCents.at(-1)}
                excluding={excluding}
                burn={burn}
              />
              {largest && (
                <View className="px-page">
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`${excluding?.id === largest.id ? "Restore" : "Preview without"} ${largest.name}`}
                    accessibilityState={{
                      selected: excluding?.id === largest.id,
                    }}
                    onPress={() => togglePreview(largest.id)}
                    className="gap-gap rounded-outer bg-surface p-4 active:opacity-75"
                  >
                    <Typography variant="caption">
                      Largest commitment
                    </Typography>
                    <View className="flex-row items-center gap-gap">
                      <TransactionIcon name={largest.name} />
                      <View className="flex-1">
                        <Typography variant="label">{largest.name}</Typography>
                        <PriceTag
                          cents={largest.monthlyCents}
                          variant="caption"
                          suffix={` / month · ${Math.round((largest.monthlyCents / burn) * 100)}% of burn`}
                        />
                      </View>
                    </View>
                    <Typography variant="label">
                      {excluding?.id === largest.id
                        ? "Restore in preview"
                        : `Preview without ${largest.name} →`}
                    </Typography>
                  </Pressable>
                </View>
              )}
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
                onPress={() => togglePreview(item.id)}
                disabled={!editable}
                onLongPress={() =>
                  openSheet({ action: "remove", subscription: item })
                }
                className={`flex-1 flex-row items-center gap-gap rounded-inner active:opacity-75 ${excluding?.id === item.id ? "bg-selection" : ""}`}
              >
                <TransactionIcon name={item.name} />
                <View className="flex-1">
                  <Typography numberOfLines={2}>{item.name}</Typography>
                  {item.schedule && (
                    <Typography variant="caption">
                      Due{" "}
                      {new Date(
                        item.schedule.nextDate + "T12:00:00",
                      ).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                      })}
                    </Typography>
                  )}
                </View>
                <PriceTag cents={item.monthlyCents} variant="label" />
              </Pressable>
              <Button
                isIconOnly
                secondary
                icon={CalendarDotsIcon}
                accessibilityLabel={`Billing day for ${item.name}`}
                disabled={!editable}
                onPress={() =>
                  openSheet({ action: "schedule", subscription: item })
                }
              />
              <Button
                isIconOnly
                secondary
                icon={TrashIcon}
                accessibilityLabel={`Remove ${item.name}`}
                disabled={!editable}
                onPress={() =>
                  openSheet({ action: "remove", subscription: item })
                }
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
        title={
          removing
            ? "Remove subscription?"
            : scheduling
              ? `${scheduling.name} billing day`
              : "Add subscription"
        }
        onClose={close}
      >
        {!removing && (
          <SubscriptionForm
            key={scheduling?.id ?? "add"}
            subscription={scheduling}
            onSaved={close}
          />
        )}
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
