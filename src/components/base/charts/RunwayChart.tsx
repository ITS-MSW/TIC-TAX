import { View } from "react-native";
import Svg, {
  Circle,
  Defs,
  Path,
  Pattern,
  Rect,
  Text as SvgText,
} from "react-native-svg";
import { useCSSVariable } from "uniwind";
import { Typography } from "@/src/components/ui/Typography";
import type { runwayForecast } from "@/src/lib/runway";

type Forecast = ReturnType<typeof runwayForecast>;

export function RunwayChart({
  horizon,
  capital,
  baseline,
  preview,
}: {
  horizon: number;
  capital: number;
  baseline: Forecast;
  preview?: Forecast;
}) {
  const [ink, violet, red] = useCSSVariable([
    "--color-text",
    "--color-tab-active",
    "--color-outflow",
  ]);
  const left = 4,
    right = 396,
    top = 12,
    floor = 112;
  const startY = capital > 0 ? top : floor;
  function endpoint({ daysCovered }: Forecast) {
    const fractionSpent =
      daysCovered > 0 ? Math.min(1, horizon / daysCovered) : 1;
    const x = left + (right - left) * Math.min(1, daysCovered / horizon);
    return { x, y: startY + (floor - startY) * fractionSpent };
  }
  const current = endpoint(baseline);
  const active = preview ? endpoint(preview) : current;
  const days = (preview ?? baseline).daysCovered;
  const short = days < horizon;
  const path = (end: typeof current) =>
    `M ${left} ${startY} L ${end.x} ${end.y}`;
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={
        short
          ? `Cash runs out around day ${Math.round(days)} of ${horizon}.`
          : `Cash covers the full ${horizon} days.`
      }
    >
      <Svg
        viewBox="0 0 400 138"
        height={142}
        width="100%"
        preserveAspectRatio="none"
        aria-hidden
      >
        {short && (
          <>
            <Defs>
              <Pattern
                id="uncoveredDays"
                width={8}
                height={8}
                patternUnits="userSpaceOnUse"
              >
                <Path
                  d="M-2 2 L2 -2 M0 8 L8 0 M6 10 L10 6"
                  stroke={red?.toString()}
                  opacity={0.35}
                />
              </Pattern>
            </Defs>
            <Rect
              x={active.x}
              y={top}
              width={right - active.x}
              height={floor - top}
              fill="url(#uncoveredDays)"
            />
          </>
        )}
        <Path
          d={`M ${left} ${floor} H ${right}`}
          stroke={ink?.toString()}
          opacity={0.15}
        />
        <Path
          d={path(current)}
          stroke={ink?.toString()}
          opacity={preview ? 0.55 : 1}
          strokeWidth={2.5}
          strokeDasharray={preview ? "5 4" : undefined}
          fill="none"
        />
        {preview && (
          <Path
            d={path(active)}
            stroke={violet?.toString()}
            strokeWidth={3}
            fill="none"
          />
        )}
        <Circle
          cx={active.x}
          cy={active.y}
          r={3.5}
          fill={(short ? red : preview ? violet : ink)?.toString()}
        />
        {short && (
          <SvgText
            x={active.x > 345 ? active.x - 5 : active.x + 5}
            y={131}
            textAnchor={active.x > 345 ? "end" : "start"}
            fontSize={12}
            fill={red?.toString()}
          >
            Day {Math.round(days)}
          </SvgText>
        )}
      </Svg>
      <View aria-hidden className="flex-row justify-between">
        <Typography variant="caption">Today</Typography>
        <Typography variant="caption">Day {horizon}</Typography>
      </View>
    </View>
  );
}
