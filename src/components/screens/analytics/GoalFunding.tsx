import { useState } from "react";
import { Keyboard, View } from "react-native";
import { adjustGoalFunding, operationKey } from "@/src/components/data/capital";
import {
  useBalanceVisibility,
  useCurrency,
} from "@/src/components/data/currency";
import type { Goal } from "@/src/components/data/schema";
import { Button } from "@/src/components/ui/Button";
import { Input } from "@/src/components/ui/Input";
import { formatPrice, PriceTag } from "@/src/components/ui/PriceTag";
import { SegmentedChoice } from "@/src/components/ui/SegmentedChoice";
import { Typography } from "@/src/components/ui/Typography";
import { parseCapital } from "@/src/lib/money";
import { dayLabel, dayOf } from "@/src/lib/spending";

export function GoalFunding({
  goal,
  available,
  onEdit,
  onSave,
}: {
  goal: Goal;
  available: number;
  onEdit: () => void;
  onSave: () => void;
}) {
  const [mode, setMode] = useState(
    goal.allocatedCents > 0 &&
      (goal.allocatedCents === goal.targetCents || available <= 0)
      ? "Release"
      : "Allocate",
  );
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const [key] = useState(operationKey);
  const { usdRate } = useCurrency();
  const [hidden] = useBalanceVisibility();
  const release = mode === "Release";
  const limit = release
    ? goal.allocatedCents
    : Math.max(0, Math.min(available, goal.targetCents - goal.allocatedCents));
  return (
    <>
      <View className="flex-row flex-wrap items-center justify-between gap-gap py-2">
        <View className="min-w-0 shrink gap-1">
          <PriceTag cents={goal.allocatedCents} variant="title" />
          <Typography variant="caption">
            of {formatPrice(goal.targetCents, usdRate)}
          </Typography>
          {goal.deadline && (
            <Typography variant="caption">
              Due {dayLabel(dayOf(goal.deadline))}
            </Typography>
          )}
        </View>
        <Button secondary pill label="Edit goal" onPress={onEdit} />
      </View>
      <SegmentedChoice
        label="Funding action"
        options={["Allocate", "Release"]}
        value={mode}
        onChange={(value) => {
          setMode(value);
          setError("");
        }}
      />
      <Input
        pill
        label="Amount (MAD)"
        placeholder="0.00"
        value={amount}
        keyboardType="decimal-pad"
        editable={limit > 0}
        onChangeText={(value) => {
          setAmount(value);
          setError("");
        }}
      />
      {!release && !hidden && (
        <Typography variant="caption">
          Available to allocate · {formatPrice(limit, null)}
        </Typography>
      )}
      {!!error && (
        <Typography accessibilityRole="alert" tone="outflow">
          {error}
        </Typography>
      )}
      <Button
        fullWidth
        pill
        disabled={limit === 0}
        label={release ? "Release funds" : "Allocate funds"}
        onPress={() => {
          const cents = parseCapital(amount);
          if (cents === null || cents <= 0) {
            setError("Enter a positive amount in MAD.");
            return;
          }
          const issue = adjustGoalFunding(goal.id, release ? -cents : cents, goal.allocatedCents, key);
          if (issue) setError(issue);
          else {
            Keyboard.dismiss();
            onSave();
          }
        }}
      />
    </>
  );
}
