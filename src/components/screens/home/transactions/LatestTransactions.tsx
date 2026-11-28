import { useState } from "react";
import { Pressable, ScrollView, useWindowDimensions, View } from "react-native";
import { LegendList } from "@legendapp/list/react-native";
import type { Transaction } from "@/src/components/data/schema";
import { PriceTag } from "@/src/components/ui/PriceTag";
import { RateAttribution } from "@/src/components/ui/RateAttribution";
import { Typography } from "@/src/components/ui/Typography";
import { Sheet } from "@/src/components/ui/Sheet";
import { TransactionIcon } from "./TransactionIcon";

function TransactionRow({ item }: { item: Transaction }) {
  const inflow = item.amountCents > 0;
  return (
    <View className="flex-row items-center gap-gap py-1">
      <TransactionIcon name={item.icon} inflow={inflow} />
      <View className="flex-1">
        <Typography>{item.name}</Typography>
      </View>
      <PriceTag
        cents={item.amountCents}
        signed
        variant="label"
        tone={inflow ? "inflow" : "outflow"}
      />
    </View>
  );
}

export function LatestTransactions({
  transactions,
}: {
  transactions: readonly Transaction[];
}) {
  const [open, setOpen] = useState(false);
  const { height } = useWindowDimensions();
  return (
    <>
      <View className="mx-2 shrink overflow-hidden rounded-outer bg-surface px-3 py-2">
        <View className="min-h-control flex-row items-center justify-between gap-gap">
          <Typography variant="caption" accessibilityRole="header">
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
              .slice(0, 8)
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
          <RateAttribution />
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
