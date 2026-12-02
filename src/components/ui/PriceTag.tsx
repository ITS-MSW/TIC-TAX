import { memo, useState, type ComponentProps } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  cubicBezier,
  useReducedMotion,
} from "react-native-reanimated";
import { useCurrency } from "@/src/components/data/currency";
import { Typography } from "./Typography";
import { formatMadCents } from "@/src/lib/money";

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
      ? whole
        ? mad.format(cents / 100)
        : formatMadCents(cents, mad)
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

function FittedPrice({
  text,
  variant,
  tone,
  animated = false,
  centered = animated,
}: TextStyle & { text: string; animated?: boolean; centered?: boolean }) {
  const reduced = useReducedMotion();
  const [availableWidth, setAvailableWidth] = useState(0);
  const [textWidth, setTextWidth] = useState(0);
  const scale =
    availableWidth && textWidth ? Math.min(1, availableWidth / textWidth) : 1;
  let place = (text.match(/\d/g) ?? []).length;
  return (
    <View
      accessible
      accessibilityLabel={text}
      accessibilityRole={variant === "amount" ? "header" : "text"}
      className={`w-full flex-row overflow-hidden ${centered ? "justify-center" : ""}`}
      onLayout={(event) => setAvailableWidth(event.nativeEvent.layout.width)}
    >
      <View
        aria-hidden
        importantForAccessibility="no-hide-descendants"
        className="shrink-0"
        onLayout={(event) => setTextWidth(event.nativeEvent.layout.width)}
      >
        <View
          className="flex-row items-center"
          style={{
            transformOrigin: centered ? "center" : "left center",
            transform: [{ scale }],
          }}
        >
          {animated && !reduced ? (
            Array.from(text).map((char, i) =>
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
            )
          ) : (
            <Typography variant={variant} tone={tone}>
              {text}
            </Typography>
          )}
        </View>
      </View>
    </View>
  );
}

export function PriceTag({
  cents,
  signed,
  animated,
  centered,
  variant,
  tone,
  whole,
  suffix = "",
}: TextStyle & {
  cents: number;
  signed?: boolean;
  animated?: boolean;
  centered?: boolean;
  suffix?: string;
  whole?: boolean;
}) {
  const { usdRate } = useCurrency();
  const text = formatPrice(cents, usdRate, signed, whole) + suffix;
  return animated || variant === "amount" ? (
    <FittedPrice
      text={text}
      variant={variant}
      tone={tone}
      animated={animated}
      centered={centered}
    />
  ) : (
    <Typography
      variant={variant}
      tone={tone}
      style={centered ? { textAlign: "center" } : undefined}
    >
      {text}
    </Typography>
  );
}
