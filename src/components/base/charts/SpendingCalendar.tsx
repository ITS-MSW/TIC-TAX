import { useMemo, useRef, useState } from "react";
import { FlatList, Pressable, StyleSheet, View } from "react-native";
import { CaretLeftIcon } from "phosphor-react-native/src/icons/CaretLeft";
import { CaretRightIcon } from "phosphor-react-native/src/icons/CaretRight";
import { useCurrency } from "@/src/components/data/currency";
import { Button } from "@/src/components/ui/Button";
import { PriceTag, formatPrice } from "@/src/components/ui/PriceTag";
import { Typography } from "@/src/components/ui/Typography";
import {
  dayFormatter,
  dayLabel,
  dateAt,
  mondayOf,
  weekdays,
  type DateRange,
} from "@/src/lib/spending";

const monthLabel = dayFormatter({ month: "short" });
const intensity = [0, 0.28, 0.5, 0.74, 1];

export function SpendingCalendar({
  range,
  daily,
  peak,
}: {
  range: DateRange;
  daily: Map<number, number>;
  peak: number;
}) {
  const [picked, setPicked] = useState(() => {
    let last = range.start;
    for (const day of daily.keys()) last = Math.max(last, day);
    return daily.size ? last : range.end;
  });
  const [width, setWidth] = useState(0);
  const { usdRate } = useCurrency();
  const first = mondayOf(range.start);
  const count = Math.floor((range.end - first) / 7) + 1;
  const pitch = Math.min(34, Math.max(23, Math.floor(width / count)));
  const grid = useRef<FlatList<number>>(null);
  const weeks = useMemo(
    () => Array.from({ length: count }, (_, i) => first + i * 7),
    [count, first],
  );
  function step(day: number) {
    setPicked(day);
    grid.current?.scrollToIndex({
      index: Math.floor((day - first) / 7),
      viewPosition: 0.5,
      animated: false,
    });
  }

  function cell(day: number, height = pitch) {
    const cents = daily.get(day) ?? 0;
    const level = cents
      ? Math.max(1, Math.ceil(4 * Math.sqrt(cents / peak)))
      : 0;
    if (day < range.start || day > range.end)
      return <View key={day} style={{ height }} />;
    return (
      <Pressable
        key={day}
        accessibilityRole="button"
        accessibilityLabel={dayLabel(day) + ", " + formatPrice(cents, usdRate)}
        accessibilityState={{ selected: day === picked }}
        onPress={() => setPicked(day)}
        style={{ height, padding: 1.5 }}
        className="active:opacity-75"
      >
        <View
          className={`flex-1 items-center justify-center overflow-hidden rounded-[4px] ${level ? "" : "bg-text/10"}`}
        >
          {level > 0 && (
            <View
              className="bg-primary"
              style={[StyleSheet.absoluteFill, { opacity: intensity[level] }]}
            />
          )}
          {day === picked && <View className="size-2 rounded-full bg-text" />}
        </View>
      </Pressable>
    );
  }
  const length = range.end - range.start + 1;
  return (
    <View className="gap-gap">
      {length <= 7 ? (
        <View className="flex-row">
          {Array.from({ length }, (_, i) => {
            const day = range.start + i;
            return (
              <View key={day} className="max-w-12 flex-1 items-stretch">
                <Typography variant="caption" style={{ textAlign: "center" }}>
                  {weekdays[day - mondayOf(day)]}
                </Typography>
                {cell(day, 40)}
              </View>
            );
          })}
        </View>
      ) : (
        <View className="flex-row items-start gap-gap">
          <View aria-hidden style={{ paddingTop: 24 }}>
            {weekdays.map((d, index) => (
              <View
                key={index}
                style={{ height: pitch }}
                className="justify-center"
              >
                <Typography variant="caption">{d}</Typography>
              </View>
            ))}
          </View>
          <View
            className="flex-1"
            onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
          >
            {width > 0 && (
              <FlatList
                horizontal
                ref={grid}
                showsHorizontalScrollIndicator={false}
                data={weeks}
                initialScrollIndex={
                  count * pitch > width
                    ? Math.max(
                        0,
                        Math.floor((picked - first) / 7) -
                          Math.floor(width / pitch) +
                          1,
                      )
                    : 0
                }
                getItemLayout={(_, i) => ({
                  index: i,
                  length: pitch,
                  offset: pitch * i,
                })}
                keyExtractor={String}
                renderItem={({ item: week }) => {
                  const last = Math.min(week + 6, range.end);
                  const newMonth =
                    week === first ||
                    dateAt(last).getUTCMonth() !==
                      dateAt(week - 1).getUTCMonth();
                  return (
                    <View style={{ width: pitch }}>
                      <View style={{ height: 24, width: 50 }}>
                        {newMonth && (
                          <Typography variant="caption">
                            {monthLabel(last)}
                          </Typography>
                        )}
                      </View>
                      {weekdays.map((_, i) => cell(week + i))}
                    </View>
                  );
                }}
              />
            )}
          </View>
        </View>
      )}
      <View className="flex-row items-center justify-between gap-gap pt-2">
        <View className="flex-1" accessibilityLiveRegion="polite">
          <Typography variant="caption">{dayLabel(picked)}</Typography>
          <PriceTag cents={daily.get(picked) ?? 0} variant="label" />
        </View>
        <Button
          pill
          secondary
          isIconOnly
          icon={CaretLeftIcon}
          accessibilityLabel="Previous day"
          disabled={picked <= range.start}
          onPress={() => step(picked - 1)}
        />
        <Button
          pill
          secondary
          isIconOnly
          icon={CaretRightIcon}
          accessibilityLabel="Next day"
          disabled={picked >= range.end}
          onPress={() => step(picked + 1)}
        />
      </View>
    </View>
  );
}
