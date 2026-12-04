import { useState } from "react";
import { FlatList, Pressable, View } from "react-native";
import { TransactionIcon } from "@/src/components/base/transactions/TransactionIcon";
import { useCurrency } from "@/src/components/data/currency";
import { Carousel } from "@/src/components/ui/Carousel";
import { PriceTag, formatPrice } from "@/src/components/ui/PriceTag";
import { Sheet } from "@/src/components/ui/Sheet";
import { Typography } from "@/src/components/ui/Typography";
import { dayLabel, dayOf, type SpendingGroup } from "@/src/lib/spending";
import { EmptyState } from "@/src/components/ui/EmptyState";
import { ChartBarIcon } from "phosphor-react-native/src/icons/ChartBar";

const share = new Intl.NumberFormat("en", {
  style: "percent",
  maximumFractionDigits: 1,
});

export function SpendingBreakdown({
  groups,
  total,
}: {
  groups: SpendingGroup[];
  total: number;
}) {
  const [selected, select] = useState<string | null>(null);
  const group = groups.find((g) => g.key === selected);
  const { usdRate } = useCurrency();
  return (
    <View className="gap-gap pt-5">
      <Typography variant="caption" accessibilityRole="header">
        Spending breakdown
      </Typography>
      {groups.length === 0 ? (
        <EmptyState glyph={ChartBarIcon} message="No spending in this period" />
      ) : (
        <Carousel
          accessibilityLabel="Spending by transaction name"
          data={groups}
          keyExtractor={(item) => item.key}
          renderItem={({ item }) => {
            const fraction = item.cents / total;
            const percent = fraction < 0.001 ? "<0.1%" : share.format(fraction);
            return (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${item.name}, ${percent}, ${formatPrice(item.cents, usdRate)}`}
                accessibilityHint="Show payments"
                onPress={() => select(item.key)}
                style={{ width: 70 }}
                className="items-center gap-gap active:opacity-75"
              >
                <View
                  style={{ height: 148 }}
                  className="w-full items-center justify-end"
                >
                  <Typography variant="caption">{percent}</Typography>
                  <View
                    className="mt-gap rounded-t-inner bg-primary"
                    style={{
                      width: 40,
                      height: Math.max(1, (112 * item.cents) / groups[0].cents),
                    }}
                  />
                </View>
                <Typography
                  variant="caption"
                  numberOfLines={2}
                  style={{ width: "100%", textAlign: "center" }}
                >
                  {item.name}
                </Typography>
                <TransactionIcon name={item.items[0].icon} />
              </Pressable>
            );
          }}
        />
      )}
      <Sheet
        title={group?.name ?? "Payments"}
        visible={!!group}
        onClose={() => select(null)}
        scrollable={false}
      >
        <FlatList
          data={group?.items}
          keyExtractor={(item) => item.id}
          style={{ flexGrow: 0 }}
          contentContainerClassName="px-page pb-page"
          ListHeaderComponent={
            group && <PriceTag cents={group.cents} variant="heading" />
          }
          renderItem={({ item }) => (
            <View className="min-h-11 flex-row items-center justify-between gap-gap">
              <Typography variant="caption">
                {dayLabel(dayOf(item.date!))}{item.paymentQuarter && " · "+item.paymentQuarter}
              </Typography>
              <PriceTag cents={-item.amountCents} variant="label" />
            </View>
          )}
        />
      </Sheet>
    </View>
  );
}
