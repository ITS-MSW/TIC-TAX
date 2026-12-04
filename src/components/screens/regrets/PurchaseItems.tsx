import { MinusIcon } from "phosphor-react-native/src/icons/Minus";
import { PlusIcon } from "phosphor-react-native/src/icons/Plus";
import { View } from "react-native";
import { Button } from "@/src/components/ui/Button";
import { PriceTag } from "@/src/components/ui/PriceTag";
import { Typography } from "@/src/components/ui/Typography";
import { PurchaseItemForm } from "./PurchaseItemForm";
import type { PurchaseItem } from "./purchaseDraft";
import { EmptyState } from "@/src/components/ui/EmptyState";
import { ShoppingCartIcon } from "phosphor-react-native/src/icons/ShoppingCart";

export function PurchaseItems({
  items,
  total,
  onRemove,
  editing,
  onEdit,
  onFinish,
}: {
  items: PurchaseItem[];
  total: number;
  onRemove: (id: number) => void;
  editing: boolean;
  onEdit: () => void;
  onFinish: () => void;
}) {
  return (
    <View className="gap-gap">
      <View className="flex-row items-center justify-between gap-gap">
        <Typography variant="label">
          {items.length
            ? `${items.length} ${items.length === 1 ? "item" : "items"}`
            : "Items"}
        </Typography>
        {editing && items.length > 0 && (
          <Button pill secondary label="Cancel" onPress={onFinish} />
        )}
        {!editing && (
          <Button
            pill
            secondary
            label="Add item"
            leadingIcon={PlusIcon}
            onPress={onEdit}
          />
        )}
      </View>
      {editing && <PurchaseItemForm total={total} onAdded={onFinish} />}
      {!items.length && (
        <EmptyState glyph={ShoppingCartIcon} message="No items yet" />
      )}
      {!editing &&
        items.map((item) => (
          <View
            key={item.id}
            className="min-h-control flex-row items-center gap-gap border-b border-edge/30 py-1"
          >
            <View className="min-w-0 flex-1">
              <Typography>{item.name}</Typography>
            </View>
            <View className="max-w-[45%] shrink">
              <PriceTag cents={item.cents} variant="label" />
            </View>
            <Button
              pill
              secondary
              isIconOnly
              icon={MinusIcon}
              accessibilityLabel={`Remove ${item.name}`}
              onPress={() => onRemove(item.id)}
            />
          </View>
        ))}
    </View>
  );
}
