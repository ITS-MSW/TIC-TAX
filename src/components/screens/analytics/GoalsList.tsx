import { useState, type ReactNode } from "react";
import { FlatList, Keyboard, Pressable, View } from "react-native";
import { GoalRing } from "@/src/components/base/charts/GoalRing";
import {
  availableForGoals,
  canEditCapital,
  useCapital,
} from "@/src/components/data/capital";
import {
  useBalanceVisibility,
  useCurrency,
} from "@/src/components/data/currency";
import { Button } from "@/src/components/ui/Button";
import { formatPrice } from "@/src/components/ui/PriceTag";
import { Sheet } from "@/src/components/ui/Sheet";
import { Typography } from "@/src/components/ui/Typography";
import { GoalForm } from "./GoalForm";
import { GoalFunding } from "./GoalFunding";

type GoalSheet = { mode: "add" } | { mode: "fund" | "edit"; id: string };

export function GoalsList({ children }: { children: ReactNode }) {
  const { data, scenario } = useCapital();
  const { usdRate } = useCurrency();
  const [hidden] = useBalanceVisibility();
  const [sheet, setSheet] = useState<GoalSheet>({ mode: "add" });
  const [visible, setVisible] = useState(false);
  const available = availableForGoals(data);
  const goal =
    sheet.mode === "add"
      ? undefined
      : data.goals.find((item) => item.id === sheet.id);
  function open(next: GoalSheet) {
    setSheet(next);
    setVisible(true);
  }
  function close() {
    Keyboard.dismiss();
    setVisible(false);
  }

  return (
    <>
      <FlatList
        data={data.goals}
        keyExtractor={(item) => item.id}
        contentContainerClassName="px-page pt-4 pb-12"
        ListHeaderComponent={
          <View className="gap-gap">
            {children}
            <View className="mt-5 flex-row items-center justify-between gap-gap pb-1">
              <View className="flex-1 gap-1">
                <Typography variant="heading">Goals</Typography>
                {!hidden && (
                  <Typography
                    variant="caption"
                    tone={available < 0 ? "outflow" : "default"}
                  >
                    {formatPrice(Math.abs(available), usdRate)}{" "}
                    {available < 0 ? "shortfall" : "available"}
                  </Typography>
                )}
              </View>
              <Button
                secondary
                pill
                label="Add goal"
                disabled={!canEditCapital(scenario)}
                onPress={() => open({ mode: "add" })}
              />
            </View>
          </View>
        }
        renderItem={({ item }) => {
          const fraction = item.allocatedCents / item.targetCents;
          const percent =
            item.allocatedCents === item.targetCents
              ? 100
              : Math.min(99, Math.round(fraction * 100));
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${item.name}, ${percent}% funded`}
              onPress={() => open({ mode: "fund", id: item.id })}
              className="mt-gap flex-row items-center gap-gap rounded-full bg-surface px-3 py-2 active:opacity-75"
            >
              <GoalRing fraction={fraction} />
              <View className="min-w-0 flex-1">
                <Typography
                  variant="title"
                  accessibilityRole="text"
                  style={{ fontVariant: ["tabular-nums"] }}
                >
                  {percent}%
                </Typography>
                <Typography variant="body" numberOfLines={2}>
                  {item.name}
                </Typography>
              </View>
            </Pressable>
          );
        }}
      />
      <Sheet
        visible={visible}
        title={
          sheet.mode === "add"
            ? "Add goal"
            : sheet.mode === "edit"
              ? "Edit goal"
              : (goal?.name ?? "Goal")
        }
        onClose={close}
      >
        {sheet.mode === "fund" && goal ? (
          <GoalFunding
            key={goal.id}
            goal={goal}
            available={available}
            onEdit={() => {
              Keyboard.dismiss();
              setSheet({ mode: "edit", id: goal.id });
            }}
            onSave={close}
          />
        ) : (
          <GoalForm key={goal?.id ?? "add"} goal={goal} onSave={close} />
        )}
      </Sheet>
    </>
  );
}
