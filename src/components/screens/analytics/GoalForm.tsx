import { useState } from "react";
import { Keyboard, View } from "react-native";
import { XIcon } from "phosphor-react-native/src/icons/X";
import { saveGoal, operationKey } from "@/src/components/data/capital";
import type { Goal } from "@/src/components/data/schema";
import { localDay } from "@/src/components/data/subscriptionSchedule";
import { Button } from "@/src/components/ui/Button";
import { CalendarMonth } from "@/src/components/ui/CalendarMonth";
import { Field } from "@/src/components/ui/Field";
import { Input } from "@/src/components/ui/Input";
import { Typography } from "@/src/components/ui/Typography";
import { capitalInputValue, parseCapital } from "@/src/lib/money";
import { dateAt, dayLabel, dayOf, monthStart } from "@/src/lib/spending";

export function GoalForm({
  goal,
  onSave,
}: {
  goal?: Goal;
  onSave: () => void;
}) {
  const [name, setName] = useState(goal?.name ?? "");
  const [target, setTarget] = useState(capitalInputValue(goal?.targetCents));
  const [deadline, setDeadline] = useState(goal?.deadline);
  const [calendar, setCalendar] = useState(false);
  const [month, setMonth] = useState(() =>
    monthStart(dayOf(deadline ?? localDay(new Date()))),
  );
  const [error, setError] = useState("");
  const [key] = useState(operationKey);
  return (
    <>
      <Input
        pill
        label="Goal name"
        placeholder="Studio monitor"
        value={name}
        onChangeText={setName}
      />
      <Input
        pill
        label="Target (MAD)"
        placeholder="0.00"
        value={target}
        onChangeText={setTarget}
        keyboardType="decimal-pad"
      />
      <Field label="Deadline (optional)">
        <View className="flex-row items-center gap-gap">
          <Button
            secondary
            pill
            label={deadline ? dayLabel(dayOf(deadline)) : "Choose date"}
            accessibilityLabel={
              deadline
                ? `Change deadline, ${dayLabel(dayOf(deadline))}`
                : "Choose date"
            }
            onPress={() => {
              Keyboard.dismiss();
              setCalendar(!calendar);
            }}
          />
          {deadline && (
            <Button
              secondary
              pill
              isIconOnly
              icon={XIcon}
              accessibilityLabel="Clear deadline"
              onPress={() => {
                setDeadline(undefined);
                setCalendar(false);
              }}
            />
          )}
        </View>
      </Field>
      {calendar && (
        <CalendarMonth
          month={month}
          setMonth={setMonth}
          start={deadline ? dayOf(deadline) : undefined}
          onSelect={(day) => {
            setDeadline(dateAt(day).toISOString().slice(0, 10));
            setCalendar(false);
          }}
        />
      )}
      {!!error && (
        <Typography tone="outflow" accessibilityRole="alert">
          {error}
        </Typography>
      )}
      <Button
        fullWidth
        pill
        label={goal ? "Save changes" : "Create goal"}
        onPress={() => {
          const issue = saveGoal(
            name,
            parseCapital(target),
            deadline,
            goal?.id,
            key,
          );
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
