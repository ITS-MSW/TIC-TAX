import { View } from "react-native";
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Path,
  Stop,
} from "react-native-svg";
import { useCSSVariable } from "uniwind";
import { useCurrency } from "@/src/components/data/currency";
import { formatPrice } from "@/src/components/ui/PriceTag";
import { Typography } from "@/src/components/ui/Typography";
import { historyPath } from "./historyPath";

type Props = {
  balances: readonly number[];
  months: number;
  comparison?: number;
};

export function RunwayChart({ balances, months, comparison }: Props) {
  const [ink, violet] = useCSSVariable([
    "--color-text",
    "--color-tab-active",
  ]).map(String);
  const { usdRate } = useCurrency();
  const capital = balances.at(-1);
  if (capital === undefined) return null;

  const historyMonths = (balances.length - 1) / 30;
  const finiteMonths = [months, comparison ?? 0].filter(Number.isFinite);
  const horizon = Math.max(
    1,
    Math.ceil(Math.max(...finiteMonths, months === Infinity ? 6 : 0)),
  );
  const x = (month: number) =>
    5 + ((historyMonths + month) / (historyMonths + horizon)) * 390;
  const low = Math.min(0, ...balances);
  const high = Math.max(0, ...balances);
  const y = (cents: number) => 120 - (108 * (cents - low)) / (high - low || 1);
  const points = balances.map((value, i) => ({
    x: x((i + 1 - balances.length) / 30),
    y: y(value),
  }));
  const history = historyPath(points);
  const today = x(0);
  const start = y(capital);
  const end = (duration: number) => ({
    x: x(Math.min(duration, horizon)),
    y: y(duration === Infinity ? capital : 0),
  });
  const baseline = end(months);
  const preview = comparison === undefined ? undefined : end(comparison);
  const forecast = capital > 0 ? ` L ${baseline.x} ${baseline.y}` : "";
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={`Capital history to today, ${formatPrice(capital, usdRate)}. Projection over ${horizon} months at current monthly burn.`}
    >
      <Svg
        height={146}
        width="100%"
        viewBox="0 0 400 138"
        preserveAspectRatio="none"
        aria-hidden
      >
        <Defs>
          <LinearGradient id="runwayFill" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={ink} stopOpacity={0.18} />
            <Stop offset="1" stopColor={ink} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Path
          d={`${history}${forecast} V 132 H ${points[0].x} Z`}
          fill="url(#runwayFill)"
        />
        <Path
          d={`M ${today} ${start} V 132`}
          stroke={ink}
          strokeOpacity={0.2}
          strokeDasharray="2 4"
        />
        <Path d={history} stroke={ink} strokeWidth={2.4} fill="none" />
        {capital > 0 && (
          <>
            <Path
              d={`M ${today} ${start}${forecast}`}
              stroke={ink}
              strokeWidth={2}
              strokeDasharray="5 5"
              fill="none"
            />
            <Circle cx={baseline.x} cy={baseline.y} r={3} fill={ink} />
            {preview && (
              <>
                <Path
                  d={`M ${today} ${start} L ${preview.x} ${preview.y}`}
                  stroke={violet}
                  strokeWidth={2.5}
                  fill="none"
                />
                <Circle cx={preview.x} cy={preview.y} r={3} fill={violet} />
              </>
            )}
          </>
        )}
        <Circle cx={today} cy={start} r={4} fill={ink} />
      </Svg>
      <View aria-hidden className="flex-row justify-between px-page">
        <View style={{ marginLeft: `${Math.max(0, today / 4 - 5)}%` }}>
          <Typography variant="caption">Today</Typography>
        </View>
        <Typography variant="caption">
          +{horizon} {horizon === 1 ? "month" : "months"}
        </Typography>
      </View>
    </View>
  );
}
