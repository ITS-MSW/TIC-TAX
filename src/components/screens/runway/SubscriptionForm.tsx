import { useState } from "react";
import {
  defaultSubscriptionTaxRate,
  subscriptionTaxRates,
  type Subscription,
} from "@/src/components/data/schema";
import { validBillingDay } from "@/src/components/data/subscriptionSchedule";
import {
  addSubscription, operationKey,
  setSubscriptionBilling,
} from "@/src/components/data/capital";
import { SegmentedChoice } from "@/src/components/ui/SegmentedChoice";
import { PriceTag } from "@/src/components/ui/PriceTag";
import { subscriptionCharge } from "@/src/lib/runway";
import { Button } from "@/src/components/ui/Button";
import { Input } from "@/src/components/ui/Input";
import { Typography } from "@/src/components/ui/Typography";
import { parseCapital } from "@/src/lib/money";

const rateOptions = subscriptionTaxRates.map((rate) => rate + "%");

export function SubscriptionForm({
  subscription,
  onSaved,
  onRemove,
}: {
  subscription?: Subscription;
  onSaved: () => void;
  onRemove?: () => void;
}) {
  const [key] = useState(operationKey);
  const [createdAt] = useState(Date.now);
  const [taxRate, setRate] = useState(
    subscription ? subscription.taxRate : defaultSubscriptionTaxRate,
  );
  const [name, setName] = useState("");
  const [amount, setAmount] = useState<string>();
  const [billingDay, setDay] = useState(
    subscription?.schedule?.day.toString() ?? "",
  );
  const day = billingDay.trim() ? Number(billingDay) : undefined;
  const validDay =
    day === undefined || (/^\d{1,2}$/.test(billingDay) && validBillingDay(day));
  const [error, setError] = useState(false);
  const initialAmount = subscription
    ? String(Math.round(subscription.monthlyCents / 100))
    : "";
  // Keep fractional legacy prices exact until the user replaces the amount.
  const cents = amount === undefined
    ? subscription?.monthlyCents ?? null
    : /^\d+$/.test(amount.trim()) ? parseCapital(amount) : null;
  const charge =
    cents === null
      ? null
      : subscriptionCharge({ monthlyCents: cents, taxRate });
  return (
    <>
      {!subscription && (
        <Input
          pill
          label="Service name"
          placeholder="e.g. Claude"
          value={name}
          onChangeText={setName}
        />
      )}
      <Input
        pill
        label="Monthly price before tax (MAD)"
        placeholder="e.g. 200"
        keyboardType="number-pad"
        value={amount ?? initialAmount}
        onChangeText={setAmount}
      />
      <Typography variant="label">Subscription tax</Typography>
      <SegmentedChoice
        compact
        label="Subscription tax"
        options={rateOptions}
        value={taxRate === undefined ? "" : taxRate + "%"}
        onChange={(value) =>
          setRate(subscriptionTaxRates[rateOptions.indexOf(value)])
        }
      />
      {charge && (
        <PriceTag whole cents={charge.totalCents} variant="label" suffix=" / month" />
      )}
      <Input
        pill
        label="Monthly billing day (optional)"
        placeholder="1–31"
        value={billingDay}
        onChangeText={setDay}
        keyboardType="number-pad"
      />
      {error && (
        <Typography accessibilityRole="alert">
          Couldn’t save this subscription. Check the details and try again.
        </Typography>
      )}
      <Button
        pill
        fullWidth
        label={subscription ? "Save billing" : "Add subscription"}
        disabled={
          !validDay || cents === null || cents <= 0 || (!subscription && !name.trim())
        }
        onPress={() => {
          if (cents === null) return;
          const saved = subscription
            ? setSubscriptionBilling(subscription.id, cents, day, taxRate, key)
            : addSubscription(name, cents, day, taxRate, key, createdAt);
          if (saved) onSaved();
          else setError(true);
        }}
      />
      {subscription && onRemove && (
        <Button
          pill
          fullWidth
          secondary
          label="Remove subscription"
          onPress={onRemove}
        />
      )}
    </>
  );
}
