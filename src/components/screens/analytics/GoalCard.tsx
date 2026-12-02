import { Pressable, View } from "react-native";
import { GoalRing } from "@/src/components/base/charts/GoalRing";
import {
  useBalanceVisibility,
  useCurrency,
} from "@/src/components/data/currency";
import type { Goal } from "@/src/components/data/schema";
import { formatPrice } from "@/src/components/ui/PriceTag";
import { Typography } from "@/src/components/ui/Typography";

export function GoalCard({
  goal,
  onPress,
}: {
  goal: Goal;
  onPress: () => void;
}) {
  const [hidden] = useBalanceVisibility();
  const { usdRate } = useCurrency();
  const fraction = goal.allocatedCents / goal.targetCents;
  const percent =
    goal.allocatedCents === goal.targetCents
      ? 100
      : Math.min(99, Math.round(fraction * 100));
  const progress = hidden
    ? "Amounts hidden"
    : `${formatPrice(goal.allocatedCents, usdRate)} of ${formatPrice(goal.targetCents, usdRate)}`;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${goal.name}, ${percent}% funded, ${progress}`}
      onPress={onPress}
      className="mt-gap flex-row items-center gap-gap rounded-full bg-surface px-3 py-2 active:opacity-75"
    >
      <GoalRing fraction={fraction} percent={percent} />
      <View className="min-w-0 flex-1 gap-1 pr-3">
        <Typography variant="heading" accessibilityRole="text">
          {goal.name}
        </Typography>
        <Typography variant="caption">{hidden ? "••••" : progress}</Typography>
      </View>
    </Pressable>
  );
}
