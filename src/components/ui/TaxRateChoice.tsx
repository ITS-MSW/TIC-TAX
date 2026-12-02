import { View } from "react-native";
import {
  subscriptionTaxRates,
  type SubscriptionTaxRate,
} from "@/src/components/data/schema";
import { SegmentedChoice } from "./SegmentedChoice";
import { Typography } from "./Typography";

const options = subscriptionTaxRates.map((r) => r + "%");
export function TaxRateChoice({
  label,
  value,
  onChange,
}: {
  label: string;
  value?: SubscriptionTaxRate;
  onChange: (rate: SubscriptionTaxRate) => void;
}) {
  return (
    <View className="gap-gap">
      <Typography variant="label">{label}</Typography>
      <SegmentedChoice
        compact
        label={label}
        options={options}
        value={value === undefined ? "" : value + "%"}
        onChange={(option) =>
          onChange(subscriptionTaxRates[options.indexOf(option)])
        }
      />
    </View>
  );
}
