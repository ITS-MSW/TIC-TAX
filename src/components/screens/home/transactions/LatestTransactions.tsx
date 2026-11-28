import { type ComponentRef, type RefObject, useState } from "react";
import { Pressable, ScrollView, useWindowDimensions, View } from "react-native";
import { LegendList } from "@legendapp/list/react-native";
import type { Transaction } from "@/src/components/data/schema";
import { formatCapital } from "@/src/lib/money";
import { Typography } from "@/src/components/ui/Typography";
import { Sheet } from "@/src/components/ui/Sheet";
import { Frost } from "@/src/components/ui/Frost";
import { TransactionIcon } from "./TransactionIcon";

function TransactionRow({ item }: { item: Transaction }) {
  const inflow = item.amountCents > 0;
  return (
    <View className="flex-row items-center gap-gap py-1">
      <TransactionIcon name={item.icon} />
      <View className="flex-1">
        <Typography>{item.name}</Typography>
      </View>
      <Typography variant="label" tone={inflow ? "inflow" : "outflow"}>
        {inflow ? "+" : ""}
        {formatCapital(item.amountCents)}
      </Typography>
    </View>
  );
}

export function LatestTransactions({
  transactions,
  background,
}: {
  transactions: readonly Transaction[];
  background: RefObject<ComponentRef<typeof View> | null>;
}) {
  const [open, setOpen] = useState(false);
  const { height } = useWindowDimensions();
  return (
    <>
      <View className="mx-2 shrink overflow-hidden rounded-outer px-3 py-2">
        <Frost target={background} />
        <View className="min-h-control flex-row items-center justify-between gap-gap">
          <Typography variant="label" accessibilityRole="header">
            Latest transactions
          </Typography>
          {!!transactions.length && (
            <Pressable
              accessibilityRole="button"
              onPress={() => setOpen(true)}
              hitSlop={4}
              className="min-h-control justify-center px-1 active:opacity-75"
            >
              <Typography variant="label">See all</Typography>
            </Pressable>
          )}
        </View>
        <ScrollView
          bounces={false}
          showsVerticalScrollIndicator={false}
          className="grow-0"
        >
          {transactions.length ? (
            transactions
              .slice(0, 6)
              .map((item) => <TransactionRow key={item.id} item={item} />)
          ) : (
            <Typography variant="caption">No transactions yet</Typography>
          )}
        </ScrollView>
      </View>
      <Sheet
        title="All transactions"
        visible={open}
        onClose={() => setOpen(false)}
        scrollable={false}
      >
        <View className="shrink px-page" style={{ height: height * 0.6 }}>
          <LegendList
            data={transactions}
            recycleItems
            estimatedItemSize={52}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => <TransactionRow item={item} />}
          />
        </View>
      </Sheet>
    </>
  );
}
