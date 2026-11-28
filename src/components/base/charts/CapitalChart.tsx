import { memo, useLayoutEffect, useRef } from "react";
import { View } from "react-native";
import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Path,
  Stop,
} from "react-native-svg";
import { useCSSVariable } from "uniwind";
import type { LedgerData } from "@/src/components/data/schema";
import { PriceTag, formatPrice } from "@/src/components/ui/PriceTag";
import { useCurrency } from "@/src/components/data/currency";
import { Typography } from "@/src/components/ui/Typography";

export const CapitalChart = memo(function CapitalChart({
  dailyCapitalCents: balances,
  chartHeight,
  hidden,
}: Pick<LedgerData, "dailyCapitalCents"> & {
  chartHeight: number;
  hidden: boolean;
}) {
  const { usdRate } = useCurrency();
  const ink = useCSSVariable("--color-text")?.toString();
  const previousHidden = useRef(hidden);
  const opacity = useSharedValue(1);
  const reduced = useReducedMotion();
  const fade = useAnimatedStyle(() => ({ opacity: opacity.get() }));

  useLayoutEffect(() => {
    if (previousHidden.current === hidden) return;
    previousHidden.current = hidden;
    opacity.set(0);
    opacity.set(
      withTiming(1, {
        duration: reduced ? 80 : 140,
        easing: Easing.bezier(0.23, 1, 0.32, 1),
        // Reduced motion keeps only the brief opacity cue.
        reduceMotion: ReduceMotion.Never,
      }),
    );
  }, [hidden, opacity, reduced]);

  const last = balances.at(-1);
  if (last === undefined) return null;
  const change = last - balances[0];
  const min = Math.min(...balances);
  const range = Math.max(...balances) - min;
  const end = 374;
  const points = balances.map((value, index) => ({
    x: end * (1 - (balances.length - 1 - index) / 29),
    y: range ? 100 - 82 * ((value - min) / range) : 56,
  }));
  const first = points[0];
  const final = points[points.length - 1];
  let line = `M ${first.x} ${first.y}`;
  for (let i = 1; i < points.length; i++) {
    const previous = points[i - 1];
    const next = points[i];
    const middle = (previous.x + next.x) / 2;
    line += ` C ${middle} ${previous.y}, ${middle} ${next.y}, ${next.x} ${next.y}`;
  }
  return (
    <View className="gap-gap">
      <View className="items-center gap-gap px-page">
        <Typography variant="caption">Total capital</Typography>
        <Animated.View style={[{ width: "100%" }, fade]}>
          <View className="items-center gap-gap">
            {hidden ? (
              <Typography
                variant="amount"
                accessibilityRole="header"
                accessibilityLabel="Balance hidden"
              >
                ••••
              </Typography>
            ) : (
              <PriceTag cents={last} variant="amount" animated />
            )}
            {balances.length === 1 ? (
              <Typography variant="caption">Today</Typography>
            ) : hidden ? (
              <Typography variant="caption">
                Over {balances.length} days
              </Typography>
            ) : (
              <PriceTag
                cents={change}
                signed
                variant="caption"
                suffix={` over ${balances.length} days`}
              />
            )}
          </View>
        </Animated.View>
      </View>
      <View
        className="pt-3"
        accessible
        accessibilityRole="image"
        accessibilityLabel={
          hidden
            ? "Capital history, balance hidden"
            : `Capital history, ${balances.length} daily balances, from ${formatPrice(balances[0], usdRate)} to ${formatPrice(last, usdRate)}`
        }
      >
        <Svg
          width="100%"
          height={chartHeight}
          viewBox="0 0 400 114"
          preserveAspectRatio="none"
          aria-hidden
        >
          <Defs>
            <LinearGradient id="capitalFill" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={ink} stopOpacity={0.23} />
              <Stop offset="1" stopColor={ink} stopOpacity={0} />
            </LinearGradient>
          </Defs>
          <Path
            d={`${line} L ${end} 114 L ${first.x} 114 Z`}
            fill="url(#capitalFill)"
          />
          <Path
            d={line}
            stroke={ink}
            strokeWidth={1.8}
            fill="none"
            vectorEffect="non-scaling-stroke"
          />
          {balances.length === 1 && (
            <Circle cx={end} cy={final.y} r={2} fill={ink} />
          )}
          <Path
            d={`M ${end} ${final.y} H 400`}
            stroke={ink}
            strokeWidth={1.5}
            strokeOpacity={0.34}
            strokeDasharray="4 5"
          />
        </Svg>
      </View>
    </View>
  );
});
