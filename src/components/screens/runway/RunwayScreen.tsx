import { portraitRatio } from "@/src/assets/stillia/portrait";
import { useRef, useState } from "react";
import { FlatList, Pressable, View } from "react-native";
import { CalendarDotsIcon } from "phosphor-react-native/src/icons/CalendarDots";
import { useCSSVariable } from "uniwind";
import { Stillia } from "@/src/components/base/mascot/Stillia";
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
import { monthlyBurn, subscriptionCharge } from "@/src/lib/runway";
import { SurvivalClock } from "./SurvivalClock";
import { SubscriptionForm } from "./SubscriptionForm";

type SheetContent =
  "add" | { action: "schedule" | "remove"; subscription: Subscription };

export default function RunwayScreen() {
  const { data, scenario } = useCapital();
  const pageInset =
    parseFloat(String(useCSSVariable("--spacing-page"))) || 0;
  const siblingGap =
    parseFloat(String(useCSSVariable("--spacing-gap"))) || 0;
  const list = useRef<FlatList<Subscription>>(null);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const excluding = data.subscriptions.find((item) => item.id === previewId);
  const burn = monthlyBurn(data.subscriptions);
  const largest = data.subscriptions.reduce<Subscription | undefined>(
    (highest, item) =>
      !highest ||
      subscriptionCharge(item).totalCents >
        subscriptionCharge(highest).totalCents
        ? item
        : highest,
    undefined,
  );
  function togglePreview(id: string) {
    const nextId = previewId === id ? null : id;
    setPreviewId(nextId);
    if (nextId) list.current?.scrollToOffset({ offset: 0, animated: false });
  }
  const [sheet, setSheet] = useState<SheetContent>("add");
  const [visible, setVisible] = useState(false);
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
            <View
              accessible
              accessibilityLabel="Loading runway"
              accessibilityRole="progressbar"
              style={{ width: 140, aspectRatio: portraitRatio }}
            >
              <Stillia pose="Loading" />
            </View>
          ) : (
            <Typography accessibilityRole="alert">
              Couldn’t load your runway.
            </Typography>
          )}
        </View>
      ) : (
        <FlatList
          ref={list}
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
                onClear={() => setPreviewId(null)}
              />
              <View
                className="px-page"
                style={{ paddingBottom: siblingGap }}
              >
                <Button
                  pill
                  fullWidth
                  label="Add subscription"
                  disabled={!editable}
                  onPress={() => openSheet("add")}
                />
              </View>
              <View
                className="flex-row items-center rounded-t-outer bg-surface px-3 py-gap"
                style={{ marginHorizontal: pageInset }}
              >
                <Typography variant="caption" accessibilityRole="header">
                  Subscriptions · {data.subscriptions.length}
                </Typography>
              </View>
            </>
          }
          renderItem={({ item }) => (
            <View
              className="flex-row items-center gap-gap bg-surface px-3 py-1"
              style={{ marginHorizontal: pageInset }}
            >
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${excluding?.id === item.id ? "End preview for" : "Preview without"} ${item.name}`}
                accessibilityHint="Compare the current plan to one without this subscription"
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
                  {excluding?.id === item.id ? (
                    <Typography variant="caption">
                      Excluded in preview
                    </Typography>
                  ) : largest?.id === item.id ? (
                    <Typography variant="caption">
                      Largest commitment
                    </Typography>
                  ) : null}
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
                <PriceTag
                  whole
                  cents={subscriptionCharge(item).totalCents}
                  variant="label"
                />
              </Pressable>
              <Button
                pill
                isIconOnly
                secondary
                icon={CalendarDotsIcon}
                accessibilityLabel={`Billing settings for ${item.name}`}
                disabled={!editable}
                onPress={() =>
                  openSheet({ action: "schedule", subscription: item })
                }
              />
            </View>
          )}
          ListEmptyComponent={
            <View
              className="bg-surface px-3 py-gap"
              style={{ marginHorizontal: pageInset }}
            >
              <Typography variant="caption">No subscriptions yet</Typography>
            </View>
          }
          ListFooterComponent={
            <View
              className="h-gap rounded-b-outer bg-surface"
              style={{ marginHorizontal: pageInset }}
            />
          }
        />
      )}
      <Sheet
        visible={visible}
        title={
          removing
            ? "Remove subscription?"
            : scheduling
              ? `${scheduling.name} billing`
              : "Add subscription"
        }
        onClose={close}
      >
        {!removing && (
          <SubscriptionForm
            key={scheduling?.id ?? "add"}
            subscription={scheduling}
            onSaved={close}
            onRemove={
              scheduling
                ? () => openSheet({ action: "remove", subscription: scheduling })
                : undefined
            }
          />
        )}
        {removing && (
          <>
            <Typography>
              Remove {removing.name} from your monthly commitments?
            </Typography>
            <Button
              pill
              fullWidth
              label="Remove subscription"
              onPress={() => {
                if (previewId === removing.id) setPreviewId(null);
                removeSubscription(removing.id);
                close();
              }}
            />
            <Button pill fullWidth secondary label="Cancel" onPress={close} />
          </>
        )}
      </Sheet>
    </LedgerPage>
  );
}
