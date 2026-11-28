import { Link } from "expo-router";
import { useCurrency } from "@/src/components/data/currency";
import { Typography } from "./Typography";

export function RateAttribution() {
  const { usdRate } = useCurrency();
  if (usdRate === null) return null;
  return (
    <Link href="https://www.exchangerate-api.com" asChild>
      <Typography accessibilityRole="link" variant="caption">
        Rates by Exchange Rate API
      </Typography>
    </Link>
  );
}
