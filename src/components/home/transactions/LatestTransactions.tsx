import { FlatList, View } from "react-native";
import type { ReactElement } from "react";
import type { Transaction } from "../../data/schema";
import { formatCapital } from "@/src/lib/money";
import { Typography } from "../../ui/Typography";
import { TransactionIcon } from "./TransactionIcon";

export function LatestTransactions({
  transactions,
  header,
  ready,
}: {
  transactions: readonly Transaction[];
  header: ReactElement;
  ready: boolean;
}) {
  return (
    <FlatList
      data={transactions}
      keyExtractor={(item) => item.id}
      contentContainerClassName="pt-gap pb-24"
      ListHeaderComponent={
        <View className="gap-gap">
          {header}
          {ready && (
            <View className="mx-page gap-gap rounded-t-outer bg-surface px-4 pt-4 pb-2">
              <Typography variant="heading">Latest transactions</Typography>
            </View>
          )}
        </View>
      }
      ListEmptyComponent={
        ready ? (
          <View className="mx-page rounded-b-outer bg-surface px-4 pb-4">
            <Typography variant="caption">No transactions yet</Typography>
          </View>
        ) : undefined
      }
      renderItem={({ item, index }) => (
        <View
          className={`mx-page flex-row items-center gap-gap bg-surface px-4 py-2 ${index === transactions.length - 1 ? "rounded-b-outer pb-4" : ""}`}
        >
          <TransactionIcon name={item.icon} />
          <View className="flex-1">
            <Typography>{item.name}</Typography>
          </View>
          <Typography variant="label">
            {item.amountCents > 0 ? "+" : ""}
            {formatCapital(item.amountCents)}
          </Typography>
        </View>
      )}
    />
  );
}
