import { useState } from "react";
import { Pressable, View } from "react-native";
import { CalendarMonth } from "@/src/components/ui/CalendarMonth";
import { CheckIcon } from "phosphor-react-native/src/icons/Check";
import { Button } from "@/src/components/ui/Button";
import { Icon } from "@/src/components/ui/Icon";
import { Typography } from "@/src/components/ui/Typography";
import { dayLabel, monthStart, type DateRange } from "@/src/lib/spending";

export const periods = [
  "This month",
  "Last 2 months",
  "Last 3 months",
] as const;
export type Period = (typeof periods)[number] | DateRange;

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
          <CalendarMonth
            month={month}
            setMonth={setMonth}
            start={range.start}
            end={range.end}
            maxDay={today}
            onSelect={selectDay}
          />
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
