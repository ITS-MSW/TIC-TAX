import { Pressable, StyleSheet, View } from "react-native";
import { CrownIcon } from "phosphor-react-native/src/icons/Crown";
import { PencilSimpleIcon } from "phosphor-react-native/src/icons/PencilSimple";
import { TransactionIcon } from "@/src/components/base/transactions/TransactionIcon";
import { useCurrency } from "@/src/components/data/currency";
import type { Subscription } from "@/src/components/data/schema";
import { Icon } from "@/src/components/ui/Icon";
import { formatPrice } from "@/src/components/ui/PriceTag";
import { Typography } from "@/src/components/ui/Typography";
import { subscriptionCharge } from "@/src/lib/runway";

type Props = {
  item: Subscription;
  largest: boolean;
  excluded: boolean;
  editable: boolean;
  onPreview: () => void;
  onEdit: () => void;
  onRemove: () => void;
};

export function SubscriptionRow({
  item, largest, excluded, editable, onPreview, onEdit, onRemove,
}: Props) {
  const { usdRate } = useCurrency();
  const amount = formatPrice(
    subscriptionCharge(item).totalCents, usdRate, false, true,
  );
  const due = item.schedule && new Date(item.schedule.nextDate + "T12:00:00")
    .toLocaleDateString(undefined, { month: "short", day: "numeric" });
  const details = [amount, due && `Due ${due}`, largest && "Largest commitment"]
    .filter(Boolean).join(". ");

  return (
    <View className={`flex-row items-center gap-gap border-t border-edge/30 py-2 ${excluded ? "bg-selection" : ""}`}>
      <Pressable
        style={StyleSheet.absoluteFill}
        accessibilityRole="button"
        accessibilityLabel={`${excluded ? "End preview for" : "Preview without"} ${item.name}`}
        accessibilityHint={`${details}. Compare the plan without this subscription.`}
        accessibilityState={{ selected: excluded }}
        disabled={!editable}
        onPress={onPreview}
        onLongPress={onRemove}
        className="rounded-inner active:bg-selection"
      />
      <View aria-hidden pointerEvents="none" className="rounded-inner bg-text/5">
        <TransactionIcon name={item.name} />
        {largest && (
          <View className="absolute -right-1 -top-1 items-center justify-center rounded-full bg-selection p-0.5">
            <Icon glyph={CrownIcon} weight="fill" size={13} />
          </View>
        )}
      </View>
      <View pointerEvents="box-none" className="min-w-0 flex-1">
        <View pointerEvents="box-none" className="flex-row items-center">
          <View aria-hidden pointerEvents="none" className="shrink">
            <Typography variant="label" numberOfLines={2}>
              {item.name}
            </Typography>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Edit ${item.name} subscription`}
            disabled={!editable}
            onPress={onEdit}
            style={{ width: 44, height: 44 }}
            className="shrink-0 items-center justify-center rounded-full active:bg-text/10"
          >
            <Icon glyph={PencilSimpleIcon} size={16} />
          </Pressable>
        </View>
        {(due || excluded) && (
          <View aria-hidden pointerEvents="none">
            {due && <Typography variant="caption">Due {due}</Typography>}
            {excluded && <Typography variant="caption">Excluded in preview</Typography>}
          </View>
        )}
      </View>
      <View aria-hidden pointerEvents="none" className="max-w-[45%]">
        <Typography variant="label" style={{ textAlign: "right", fontVariant: ["tabular-nums"] }}>
          {amount}
        </Typography>
      </View>
    </View>
  );
}
