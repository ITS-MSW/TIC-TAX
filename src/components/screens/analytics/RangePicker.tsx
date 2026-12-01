import { useState } from "react";
import { Pressable, View } from "react-native";
import { CaretLeftIcon } from "phosphor-react-native/src/icons/CaretLeft";
import { CaretRightIcon } from "phosphor-react-native/src/icons/CaretRight";
import { CheckIcon } from "phosphor-react-native/src/icons/Check";
import { Button } from "@/src/components/ui/Button";
import { Icon } from "@/src/components/ui/Icon";
import { Typography } from "@/src/components/ui/Typography";
import {
  dateAt,
  dayFormatter,
  dayLabel,
  mondayOf,
  weekdays,
  monthStart,
  type DateRange,
} from "@/src/lib/spending";

export const periods = [
  "This month",
  "Last 2 months",
  "Last 3 months",
] as const;
export type Period = (typeof periods)[number] | DateRange;
const monthLabel = dayFormatter({ month: "long", year: "numeric" });

export function rangeFor(period: Period, today: number): DateRange {
  return typeof period === "string"
    ? { start: monthStart(today, -periods.indexOf(period)), end: today }
    : period;
}

export function RangePicker({
  period,
  today,
  onApply,
}: {
  period: Period;
  today: number;
  onApply: (value: Period) => void;
}) {
  const [custom, setCustom] = useState(typeof period !== "string");
  const [range, setRange] = useState(rangeFor(period, today));
  const [edge, setEdge] = useState<"start" | "end">("start");
  const [month, setMonth] = useState(monthStart(range.start));
  function selectDay(day: number) {
    if (edge === "start") {
      setRange({ start: day, end: Math.max(day, range.end) });
      setEdge("end");
    } else {
      setRange({ start: Math.min(range.start, day), end: day });
    }
  }
  const first = mondayOf(month);
  const next = monthStart(month, 1);
  return (
    <>
      {periods.map((item) => (
        <Pressable
          key={item}
          accessibilityRole="radio"
          accessibilityState={{ checked: !custom && item === period }}
          onPress={() => onApply(item)}
          className="min-h-11 flex-row items-center justify-between rounded-inner px-2 active:bg-selection"
        >
          <Typography>{item}</Typography>
          {!custom && item === period && <Icon glyph={CheckIcon} size={18} />}
        </Pressable>
      ))}
      {custom ? (
        <>
          <View className="flex-row gap-gap">
            {(["start", "end"] as const).map((side) => (
              <Pressable
                key={side}
                accessibilityRole="button"
                accessibilityState={{ selected: edge === side }}
                onPress={() => {
                  setEdge(side);
                  setMonth(monthStart(range[side]));
                }}
                className={`flex-1 rounded-inner p-2 ${edge === side ? "bg-selection" : "bg-text/5"}`}
              >
                <Typography variant="caption">
                  {side === "start" ? "From" : "To"}
                </Typography>
                <Typography variant="label">{dayLabel(range[side])}</Typography>
              </Pressable>
            ))}
          </View>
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
              disabled={next > today}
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
            {Array.from(
              { length: Math.ceil((next - first) / 7) * 7 },
              (_, i) => {
                const day = first + i;
                const inside = day >= month && day < next;
                const selected = day === range.start || day === range.end;
                return (
                  <View key={day} style={{ width: "14.2857%" }}>
                    {inside && (
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={dayLabel(day)}
                        accessibilityState={{ selected, disabled: day > today }}
                        disabled={day > today}
                        onPress={() => selectDay(day)}
                        className={`min-h-10 items-center justify-center rounded-inner ${selected ? "bg-primary" : day > range.start && day < range.end ? "bg-selection" : ""} ${day > today ? "opacity-30" : ""}`}
                      >
                        <Typography tone={selected ? "onPrimary" : "default"}>
                          {dateAt(day).getUTCDate()}
                        </Typography>
                      </Pressable>
                    )}
                  </View>
                );
              },
            )}
          </View>
          <Button
            fullWidth
            label="Apply dates"
            onPress={() => onApply(range)}
          />
        </>
      ) : (
        <Button
          secondary
          fullWidth
          label="Custom dates"
          onPress={() => setCustom(true)}
        />
      )}
    </>
  );
}
