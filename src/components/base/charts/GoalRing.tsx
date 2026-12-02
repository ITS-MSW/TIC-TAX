import { useId } from "react";
import { View } from "react-native";
import { Typography } from "@/src/components/ui/Typography";
import Svg, {
  Circle,
  Defs,
  RadialGradient,
  Rect,
  Stop,
} from "react-native-svg";
import { useCSSVariable } from "uniwind";

const radius = 27;
const circumference = 2 * Math.PI * radius;

export function GoalRing({
  fraction,
  percent,
}: {
  fraction: number;
  percent: number;
}) {
  const glow = useId().replace(/:/g, "");
  const accent = String(useCSSVariable("--color-tab-active"));
  return (
    <View aria-hidden className="items-center justify-center">
      <Svg width={84} height={84} viewBox="0 0 76 76" aria-hidden>
        <Defs>
          <RadialGradient id={glow} cx="50%" cy="58%" rx="50%" ry="50%">
            <Stop offset="0" stopColor={accent} stopOpacity={0.24} />
            <Stop offset="1" stopColor={accent} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width={76} height={76} fill={`url(#${glow})`} />
        <Circle
          cx={38}
          cy={38}
          r={radius}
          fill="none"
          stroke={accent}
          strokeOpacity={0.22}
          strokeWidth={7}
        />
        {fraction > 0 && (
          <Circle
            cx={38}
            cy={38}
            r={radius}
            fill="none"
            stroke={accent}
            strokeWidth={7}
            strokeLinecap="round"
            transform="rotate(-90 38 38)"
            strokeDasharray={
              fraction < 1
                ? [circumference * fraction, circumference]
                : undefined
            }
          />
        )}
      </Svg>
      <View className="absolute inset-0 items-center justify-center">
        <Typography
          variant="pageHeading"
          numberOfLines={1}
          adjustsFontSizeToFit
          style={{ maxWidth: 50 }}
        >
          {percent}%
        </Typography>
      </View>
    </View>
  );
}
