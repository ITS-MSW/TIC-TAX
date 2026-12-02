import { RunwayDial } from "@/src/components/base/charts/RunwayDial";
import { useState } from "react";
import { View } from "react-native";
import { XIcon } from "phosphor-react-native/src/icons/X";
import type { Subscription } from "@/src/components/data/schema";
import { useBalanceVisibility } from "@/src/components/data/currency";
import { Card } from "@/src/components/ui/Card";
import { Button } from "@/src/components/ui/Button";
import { PriceTag } from "@/src/components/ui/PriceTag";
import { SegmentedChoice } from "@/src/components/ui/SegmentedChoice";
import { Typography } from "@/src/components/ui/Typography";
import {
  daysPerMonth,
  runwayForecast,
  subscriptionCharge,
} from "@/src/lib/runway";

const horizons = ["15d", "30d", "60d", "90d"];

function Outcome({
  label,
  forecast,
}: {
  label: string;
  forecast: ReturnType<typeof runwayForecast>;
}) {
  const gap = forecast.remainingCents < 0;
  return (
    <View className="flex-row flex-wrap items-center justify-between gap-x-gap">
      <View style={{ flexGrow: 1, flexBasis: 96 }}>
        <Typography variant="caption">{label}</Typography>
      </View>
      <PriceTag
        whole
        cents={Math.abs(forecast.remainingCents)}
        variant="heading"
        tone={gap ? "outflow" : "inflow"}
        suffix={gap ? " short" : " left"}
      />
    </View>
  );
}

export function SurvivalClock({
  capital,
  burn,
  excluding,
  onClear,
}: {
  capital?: number;
  burn: number;
  excluding?: Subscription;
  onClear: () => void;
}) {
  const [picked, setChoice] = useState("30d");
  const [hidden] = useBalanceVisibility();
  const choice = horizons.includes(picked) ? picked : "30d";
  const horizon = parseInt(choice, 10);
  const current =
    capital === undefined ? undefined : runwayForecast(capital, burn, horizon);
  const shortfall = current !== undefined && current.remainingCents < 0;
  const preview =
    excluding && capital !== undefined
      ? runwayForecast(
          capital,
          burn - subscriptionCharge(excluding).totalCents,
          horizon,
        )
      : undefined;
  return (
    <View className="gap-gap p-page">
      <View className="items-center gap-gap">
        <Typography variant="caption">Current runway</Typography>
        {!hidden && current ? (
          <RunwayDial days={current.daysCovered} />
        ) : (
          <Typography
            variant="amount"
            accessibilityRole="header"
            accessibilityLabel={hidden ? "Runway hidden" : "Runway unavailable"}
          >
            {hidden ? "••••" : "—"}
          </Typography>
        )}
        <PriceTag
          whole
          cents={burn / daysPerMonth}
          variant="caption"
          suffix=" / day including tax"
        />
      </View>
      {!hidden &&
        (current ? (
          <View className="pt-gap">
            <View className="self-center" style={{ marginBottom: -12, zIndex: 1 }}>
              <SegmentedChoice
                compact
                label="Planning horizon"
                options={horizons}
                value={choice}
                onChange={setChoice}
              />
            </View>
            <Card>
              <View accessibilityLiveRegion="polite" className="gap-gap pt-gap">
                {preview && excluding ? (
                  <View className="flex-row items-center gap-gap">
                    <View className="flex-1 gap-gap">
                      <Outcome label="Current plan" forecast={current} />
                      <Outcome
                        label={`Without ${excluding.name}`}
                        forecast={preview}
                      />
                    </View>
                    <Button
                      pill
                      isIconOnly
                      secondary
                      icon={XIcon}
                      accessibilityLabel="End preview"
                      onPress={onClear}
                    />
                  </View>
                ) : (
                  <View className="items-center">
                    <PriceTag
                      whole
                      centered
                      animated
                      cents={Math.abs(current.remainingCents)}
                      variant="amount"
                      tone={shortfall ? "outflow" : "inflow"}
                    />
                    <Typography variant="caption">
                      {shortfall ? `Short by day ${horizon}` : "Projected balance"}
                    </Typography>
                  </View>
                )}
              </View>
            </Card>
          </View>
        ) : (
          <Typography variant="caption">Add a balance on Home</Typography>
        ))}
      {hidden && excluding && (
        <Button pill secondary label="End preview" onPress={onClear} />
      )}
    </View>
  );
}
