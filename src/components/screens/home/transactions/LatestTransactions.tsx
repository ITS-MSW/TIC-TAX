import { useState } from "react";
import { Pressable, ScrollView, useWindowDimensions, View } from "react-native";
import { LegendList } from "@legendapp/list/react-native";
import type { Transaction } from "@/src/components/data/schema";
import { PriceTag } from "@/src/components/ui/PriceTag";
import { Typography } from "@/src/components/ui/Typography";
import { Sheet } from "@/src/components/ui/Sheet";
import { TransactionIcon } from "@/src/components/base/transactions/TransactionIcon";
import { TransactionDetails } from "./TransactionDetails";
import { EmptyState } from "@/src/components/ui/EmptyState";
import { ReceiptIcon } from "phosphor-react-native/src/icons/Receipt";

function TransactionRow({
  item,
  onSelect,
}: {
  item: Transaction;
  onSelect: (item: Transaction) => void;
}) {
  const inflow = item.amountCents > 0;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => onSelect(item)}
      className="flex-row items-center gap-gap py-1 active:opacity-75"
    >
      <TransactionIcon name={item.icon} inflow={inflow} />
      <View className="flex-1">
        <Typography>{item.name}</Typography>
        {item.reversed && <Typography variant="caption">Reversed</Typography>}
      </View>
      <PriceTag
        cents={item.amountCents}
        signed
        variant="label"
        tone={inflow ? "inflow" : "outflow"}
      />
    </Pressable>
  );
}

export function LatestTransactions({
  transactions,
}: {
  transactions: readonly Transaction[];
}) {
  const [selected, setSelected] = useState<Transaction | null>(null);
  const [history, setHistory] = useState(false);
  const { height } = useWindowDimensions();
  const active=transactions.filter(t=>!t.reversed);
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
              onPress={() => setHistory(true)}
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
          {active.length ? (
            active
              .slice(0, 8)
              .map((item) => (
                <TransactionRow
                  key={item.id}
                  item={item}
                  onSelect={setSelected}
                />
              ))
          ) : (
            <EmptyState glyph={ReceiptIcon} message={transactions.length ? "No active transactions" : "No transactions yet"} />
          )}
        </ScrollView>
      </View>
      <Sheet
        size="large"
        title={selected ? "Transaction details" : "All transactions"}
        visible={history || selected !== null}
        onClose={() => {
          setSelected(null);
          setHistory(false);
        }}
        scrollable={false}
      >
        {history && (
          <View
            className="shrink px-page"
            style={{
              height: height * 0.6,
              display: selected ? "none" : "flex",
            }}
          >
            <LegendList
              data={transactions}
              recycleItems
              estimatedItemSize={52}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TransactionRow item={item} onSelect={setSelected} />
              )}
              ListEmptyComponent={
                <EmptyState glyph={ReceiptIcon} message="No transactions yet" />
              }
            />
          </View>
        )}
        {selected && (
          <TransactionDetails
            key={selected.id}
            item={transactions.find(t=>t.id===selected.id) ?? selected}
            goBack={history ? () => setSelected(null) : undefined}
          />
        )}
      </Sheet>
    </>
  );
}
