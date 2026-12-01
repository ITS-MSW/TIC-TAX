import { useMemo, useState } from "react";
import { router } from "expo-router";
import { ActivityIndicator, ScrollView, View } from "react-native";
import { ArrowLeftIcon } from "phosphor-react-native/src/icons/ArrowLeft";
import { SpendingBreakdown } from "@/src/components/base/charts/SpendingBreakdown";
import { SpendingCalendar } from "@/src/components/base/charts/SpendingCalendar";
import { useCapital } from "@/src/components/data/capital";
import { localDay } from "@/src/components/data/subscriptionSchedule";
import { LedgerPage } from "@/src/components/layout/LedgerPage";
import { Button } from "@/src/components/ui/Button";
import { PriceTag } from "@/src/components/ui/PriceTag";
import { Sheet } from "@/src/components/ui/Sheet";
import { Typography } from "@/src/components/ui/Typography";
import { dayOf, dayLabel, spendingInRange } from "@/src/lib/spending";
import { RangePicker, rangeFor, type Period } from "./RangePicker";

export default function AnalyticsScreen() {
  const { data, scenario } = useCapital();
  const [period, setPeriod] = useState<Period>("Last 3 months");
  const [open, setOpen] = useState(false);
  const today = dayOf(localDay(new Date()));
  const range = useMemo(() => rangeFor(period, today), [period, today]);
  const spending = useMemo(
    () => spendingInRange(data.transactions, range),
    [data.transactions, range],
  );
  return (
    <LedgerPage>
      <View className="flex-row items-center gap-gap px-page py-gap">
        <Button
          pill
          secondary
          isIconOnly
          icon={ArrowLeftIcon}
          accessibilityLabel="Back to Home"
          onPress={() => router.dismissTo("/")}
        />
        <View className="flex-1">
          <Typography variant="pageHeading">Analytics</Typography>
        </View>
        <Button
          pill
          secondary
          label={typeof period === "string" ? period : "Custom dates"}
          accessibilityLabel="Choose date range"
          onPress={() => setOpen(true)}
        />
      </View>
      {scenario === "Loading" ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator accessibilityLabel="Loading analytics" />
        </View>
      ) : scenario === "Error" ? (
        <View className="p-page">
          <Typography accessibilityRole="alert">
            Couldn’t load spending.
          </Typography>
        </View>
      ) : (
        <ScrollView contentContainerClassName="gap-gap px-page pt-4 pb-12">
          <View className="gap-gap pb-3">
            <Typography variant="caption">Total spent</Typography>
            <PriceTag cents={spending.total} variant="amount" />
            {typeof period !== "string" && (
              <Typography variant="caption">
                {dayLabel(range.start)} – {dayLabel(range.end)}
              </Typography>
            )}
          </View>
          <SpendingCalendar
            key={range.start + "/" + range.end}
            range={range}
            daily={spending.daily}
            peak={spending.peak}
          />
          <SpendingBreakdown groups={spending.groups} total={spending.total} />
        </ScrollView>
      )}
      <Sheet visible={open} title="Date range" onClose={() => setOpen(false)}>
        <RangePicker
          period={period}
          today={today}
          onApply={(value) => {
            setPeriod(value);
            setOpen(false);
          }}
        />
      </Sheet>
    </LedgerPage>
  );
}
