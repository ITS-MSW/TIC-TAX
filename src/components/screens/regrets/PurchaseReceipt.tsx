import { Pressable, View } from "react-native";
import { ReceiptIcon } from "phosphor-react-native/src/icons/Receipt";
import Svg, { Path } from "react-native-svg";
import { useCSSVariable } from "uniwind";
import {
  useBalanceVisibility,
  useCurrency,
} from "@/src/components/data/currency";
import { Icon } from "@/src/components/ui/Icon";
import { formatPrice, PriceTag } from "@/src/components/ui/PriceTag";
import { Typography } from "@/src/components/ui/Typography";
import { runwayDays } from "@/src/lib/runway";

export type PurchaseItem = { id: number; name: string; cents: number };

// Net is 99% of gross. Split off the whole cents before rounding the reserve.
export function invoiceNeeded(total: number) {
  return total + Math.floor(total / 99) + Number(total % 99 !== 0);
}

const tornEdge = "M0 0 " + "l5 5 5 -5 ".repeat(32) + "Z";
const row = "flex-row flex-wrap items-baseline justify-between gap-gap";

export function PurchaseReceipt({
  items,
  total,
  capital,
  burn,
  onRemove,
}: {
  items: PurchaseItem[];
  total: number;
  capital?: number;
  burn: number;
  onRemove: (id: number) => void;
}) {
  const [hidden] = useBalanceVisibility();
  const { usdRate } = useCurrency();
  const surface = useCSSVariable("--color-surface");
  const remaining = capital === undefined ? undefined : capital - total;
  const daysLost =
    capital !== undefined && remaining !== undefined && burn > 0
      ? Math.round(runwayDays(capital, burn)) -
        Math.round(runwayDays(remaining, burn))
      : undefined;

  return (
    <View>
      <View className="gap-gap rounded-t-outer bg-surface p-page">
        <View className="flex-row items-center justify-between gap-gap pb-3">
          <View className="flex-row items-center gap-gap">
            <Icon glyph={ReceiptIcon} />
            <Typography variant="pageHeading">Regrets</Typography>
          </View>
          <Typography variant="caption">
            {items.length} {items.length === 1 ? "item" : "items"}
          </Typography>
        </View>
        {!items.length && (
          <Typography variant="caption">No items yet</Typography>
        )}
        {items.map((item) => (
          <Pressable
            key={item.id}
            accessibilityRole="button"
            accessibilityLabel={
              item.name + ", " + formatPrice(item.cents, usdRate)
            }
            accessibilityHint="Hold to remove this item"
            accessibilityActions={[{ name: "remove", label: "Remove item" }]}
            onAccessibilityAction={({ nativeEvent }) => {
              if (nativeEvent.actionName === "remove") onRemove(item.id);
            }}
            onLongPress={() => onRemove(item.id)}
            className={row + " min-h-control active:opacity-75"}
          >
            <View style={{ flexBasis: 110, flexGrow: 1 }}>
              <Typography>{item.name}</Typography>
            </View>
            <PriceTag cents={item.cents} variant="label" />
          </Pressable>
        ))}
        {items.length > 0 && (
          <>
            <View className="border-t border-dashed border-edge" />
            <View className={row}>
              <Typography variant="label">Total</Typography>
              <View className="max-w-full shrink">
                <PriceTag animated cents={total} variant="heading" />
              </View>
            </View>
            <View className="items-center py-5">
              {hidden ? (
                <Typography accessibilityLabel="Runway hidden">••••</Typography>
              ) : capital === undefined ? (
                <Typography>Add a balance on Home</Typography>
              ) : daysLost === undefined ? (
                <Typography>No monthly commitments</Typography>
              ) : (
                <>
                  <Typography variant="amount">{daysLost}</Typography>
                  <Typography variant="label">
                    {daysLost === 1 ? "day" : "days"} of runway lost
                  </Typography>
                </>
              )}
            </View>
            <View className={row}>
              <Typography variant="caption">Cash after purchase</Typography>
              {hidden || remaining === undefined ? (
                <Typography
                  accessibilityLabel={
                    hidden ? "Balance hidden" : "Balance unavailable"
                  }
                >
                  {hidden ? "••••" : "—"}
                </Typography>
              ) : Number.isSafeInteger(remaining) ? (
                <PriceTag
                  cents={remaining}
                  tone={remaining < 0 ? "outflow" : "default"}
                />
              ) : (
                <Typography>Amount out of range</Typography>
              )}
            </View>
            <View className={row}>
              <Typography variant="caption">Invoice needed</Typography>
              <PriceTag cents={invoiceNeeded(total)} />
            </View>
          </>
        )}
      </View>
      <Svg
        width="100%"
        height={7}
        viewBox="0 0 320 5"
        preserveAspectRatio="none"
        aria-hidden
      >
        <Path d={tornEdge} fill={surface?.toString()} />
      </Svg>
    </View>
  );
}
