import { useState } from "react";
import { FlatList, Pressable, View } from "react-native";
import { CaretRightIcon } from "phosphor-react-native/src/icons/CaretRight";
import { TransactionIcon } from "@/src/components/base/transactions/TransactionIcon";
import { Card } from "@/src/components/ui/Card";
import { Icon } from "@/src/components/ui/Icon";
import { PriceTag } from "@/src/components/ui/PriceTag";
import { Sheet } from "@/src/components/ui/Sheet";
import { Typography } from "@/src/components/ui/Typography";
import { dayLabel, dayOf, type SpendingGroup } from "@/src/lib/spending";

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
  const group = groups.find((g) => g.name === selected);
  return (
    <Card>
      <Typography variant="heading">Spending breakdown</Typography>
      {groups.length === 0 && (
        <Typography variant="caption">No spending in this period</Typography>
      )}
      {groups.map((g) => {
        const fraction = g.cents / total;
        return (
          <Pressable
            key={g.name}
            accessibilityRole="button"
            accessibilityHint="Show payments"
            onPress={() => select(g.name)}
            className="flex-row items-center gap-gap rounded-inner py-2 active:bg-selection"
          >
            <TransactionIcon name={g.items[0].icon} />
            <View className="flex-1 gap-gap">
              <View className="flex-row flex-wrap items-center justify-between gap-gap">
                <View className="shrink">
                  <Typography variant="label">{g.name}</Typography>
                </View>
                <PriceTag cents={g.cents} variant="label" />
              </View>
              <View className="flex-row items-center gap-gap">
                <View className="h-2 flex-1 overflow-hidden rounded-full bg-text/10">
                  <View
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${fraction * 100}%`, minWidth: 2 }}
                  />
                </View>
                <Typography variant="caption">
                  {fraction < 0.001 ? "<0.1%" : share.format(fraction)}
                </Typography>
              </View>
            </View>
            <Icon glyph={CaretRightIcon} size={14} />
          </Pressable>
        );
      })}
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
          renderItem={({ item }) => (
            <View className="min-h-11 flex-row items-center justify-between gap-gap">
              <Typography variant="caption">
                {dayLabel(dayOf(item.date!))}
              </Typography>
              <PriceTag cents={-item.amountCents} variant="label" />
            </View>
          )}
        />
      </Sheet>
    </Card>
  );
}
