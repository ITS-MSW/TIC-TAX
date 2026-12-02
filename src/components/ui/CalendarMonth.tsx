import { Pressable, View } from "react-native";
import { CaretLeftIcon } from "phosphor-react-native/src/icons/CaretLeft";
import { CaretRightIcon } from "phosphor-react-native/src/icons/CaretRight";
import {
  dateAt,
  dayFormatter,
  dayLabel,
  mondayOf,
  monthStart,
  weekdays,
} from "@/src/lib/spending";
import { Button } from "./Button";
import { Typography } from "./Typography";

const monthLabel = dayFormatter({ month: "long", year: "numeric" });

export function CalendarMonth({
  month,
  setMonth,
  start,
  end,
  maxDay,
  onSelect,
}: {
  month: number;
  setMonth: (month: number) => void;
  start?: number;
  end?: number;
  maxDay?: number;
  onSelect: (day: number) => void;
}) {
  const first = mondayOf(month);
  const next = monthStart(month, 1);
  return (
    <>
      <View className="flex-row items-center justify-between">
        <Button
          secondary
          isIconOnly
          icon={CaretLeftIcon}
          accessibilityLabel="Previous month"
          onPress={() => setMonth(monthStart(month, -1))}
        />
        <Typography variant="label">{monthLabel(month)}</Typography>
        <Button
          secondary
          isIconOnly
          icon={CaretRightIcon}
          accessibilityLabel="Next month"
          disabled={maxDay !== undefined && next > maxDay}
          onPress={() => setMonth(next)}
        />
      </View>
      <View className="flex-row">
        {weekdays.map((d, i) => (
          <View key={i} className="flex-1 items-center">
            <Typography variant="caption">{d}</Typography>
          </View>
        ))}
      </View>
      <View className="flex-row flex-wrap">
        {Array.from({ length: Math.ceil((next - first) / 7) * 7 }, (_, i) => {
          const day = first + i;
          const inside = day >= month && day < next;
          const selected = day === start || day === end;
          const disabled = maxDay !== undefined && day > maxDay;
          return (
            <View key={day} style={{ width: "14.2857%" }}>
              {inside && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={dayLabel(day)}
                  accessibilityState={{ selected, disabled }}
                  disabled={disabled}
                  onPress={() => onSelect(day)}
                  className={`min-h-11 items-center justify-center rounded-inner ${selected ? "bg-primary" : start !== undefined && end !== undefined && day > start && day < end ? "bg-selection" : ""} ${disabled ? "opacity-30" : ""}`}
                >
                  <Typography tone={selected ? "onPrimary" : "default"}>
                    {dateAt(day).getUTCDate()}
                  </Typography>
                </Pressable>
              )}
            </View>
          );
        })}
      </View>
    </>
  );
}
