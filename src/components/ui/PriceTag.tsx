import { memo, useState, type ComponentProps } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  cubicBezier,
  useReducedMotion,
} from "react-native-reanimated";
import { useCurrency } from "@/src/components/data/currency";
import { Typography } from "./Typography";

function currencyFormats(digits: number) {
  const options = {
    style: "currency",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  } as const;
  return {
    mad: new Intl.NumberFormat("fr-MA", {
      ...options,
      currency: "MAD",
      currencyDisplay: "code",
    }),
    usd: new Intl.NumberFormat("en-US", { ...options, currency: "USD" }),
  };
}
const fractionalPrices = currencyFormats(2);
const wholePrices = currencyFormats(0);

export function formatPrice(
  cents: number,
  usdRate: number | null,
  signed = false,
  whole = false,
) {
  const { mad, usd } = whole ? wholePrices : fractionalPrices;
  const amount =
    usdRate === null
      ? mad.format(cents / 100)
      : usd.format((cents / 100) * usdRate);
  return signed && cents > 0 ? "+" + amount : amount;
}

type TextStyle = Pick<ComponentProps<typeof Typography>, "variant" | "tone">;
const tabular = { fontVariant: ["tabular-nums"] } as const;
const roll = {
  from: { transform: [{ translateY: "100%" }] },
  to: { transform: [{ translateY: "0%" }] },
} as const;
const easing = cubicBezier(0.23, 1, 0.32, 1);

const Digit = memo(function Digit({
  digit,
  variant,
  tone,
}: TextStyle & { digit: string }) {
  const [pair, setPair] = useState({ current: digit, previous: digit });
  if (pair.current !== digit)
    setPair({ current: digit, previous: pair.current });

  return (
    <View className="overflow-hidden">
      <Animated.View
        key={digit}
        style={
          pair.previous === digit
            ? undefined
            : {
                animationName: roll,
                animationDuration: 160,
                animationTimingFunction: easing,
              }
        }
      >
        {pair.previous !== digit && (
          <View
            style={[
              StyleSheet.absoluteFill,
              { transform: [{ translateY: "-100%" }] },
            ]}
          >
            <Typography variant={variant} tone={tone} style={tabular}>
              {pair.previous}
            </Typography>
          </View>
        )}
        <Typography variant={variant} tone={tone} style={tabular}>
          {digit}
        </Typography>
      </Animated.View>
    </View>
  );
});

function RollingPrice({ text, variant, tone }: TextStyle & { text: string }) {
  const reduced = useReducedMotion();
  const [availableWidth, setAvailableWidth] = useState(0);
  const [textWidth, setTextWidth] = useState(0);
  const tooWide = availableWidth > 0 && textWidth > availableWidth;
  const role = variant === "amount" ? "header" : "text";
  if (reduced) {
    return (
      <Typography
        accessibilityRole={role}
        variant={variant}
        tone={tone}
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {text}
      </Typography>
    );
  }
  let place = (text.match(/\d/g) ?? []).length;
  return (
    <View
      accessible
      accessibilityLabel={text}
      accessibilityRole={role}
      className="w-full flex-row justify-center overflow-hidden"
      onLayout={(event) => setAvailableWidth(event.nativeEvent.layout.width)}
    >
      <View
        aria-hidden
        importantForAccessibility="no-hide-descendants"
        className="shrink-0 flex-row items-center"
        style={{ opacity: tooWide ? 0 : 1 }}
        onLayout={(event) => setTextWidth(event.nativeEvent.layout.width)}
      >
        {Array.from(text).map((char, i) =>
          /\d/.test(char) ? (
            <Digit
              key={`digit-${--place}`}
              digit={char}
              variant={variant}
              tone={tone}
            />
          ) : (
            <Typography
              key={`mark-${place}-${i}`}
              variant={variant}
              tone={tone}
            >
              {char}
            </Typography>
          ),
        )}
      </View>
      {tooWide && (
        <View
          aria-hidden
          className="absolute inset-0 items-center justify-center"
        >
          <Typography
            variant={variant}
            tone={tone}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {text}
          </Typography>
        </View>
      )}
    </View>
  );
}

export function PriceTag({
  cents,
  signed,
  animated,
  variant,
  tone,
  whole,
  suffix = "",
}: TextStyle & {
  cents: number;
  signed?: boolean;
  animated?: boolean;
  suffix?: string;
  whole?: boolean;
}) {
  const { usdRate } = useCurrency();
  const text = formatPrice(cents, usdRate, signed, whole) + suffix;
  return animated ? (
    <RollingPrice text={text} variant={variant} tone={tone} />
  ) : (
    <Typography variant={variant} tone={tone}>
      {text}
    </Typography>
  );
}
