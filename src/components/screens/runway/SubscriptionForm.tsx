import { useState } from "react";
import type { Subscription } from "@/src/components/data/schema";
import { validBillingDay } from "@/src/components/data/subscriptionSchedule";
import { addSubscription, setBillingDay } from "@/src/components/data/capital";
import { Button } from "@/src/components/ui/Button";
import { Input } from "@/src/components/ui/Input";
import { Typography } from "@/src/components/ui/Typography";
import { parseCapital } from "@/src/lib/money";

export function SubscriptionForm({
  subscription,
  onSaved,
}: {
  subscription?: Subscription;
  onSaved: () => void;
}) {
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [billingDay, setDay] = useState(
    subscription?.schedule?.day.toString() ?? "",
  );
  const day = billingDay.trim() ? Number(billingDay) : undefined;
  const validDay =
    day === undefined || (/^\d{1,2}$/.test(billingDay) && validBillingDay(day));
  const [error, setError] = useState(false);
  const cents = parseCapital(amount);
  return (
    <>
      {!subscription && (
        <>
          <Input
            label="Service name"
            placeholder="e.g. Claude"
            value={name}
            onChangeText={setName}
          />
          <Input
            label="Monthly cost (MAD)"
            placeholder="0.00"
            keyboardType="decimal-pad"
            value={amount}
            onChangeText={setAmount}
          />
        </>
      )}
      <Input
        label="Monthly billing day (optional)"
        placeholder="1–31"
        value={billingDay}
        onChangeText={setDay}
        keyboardType="number-pad"
      />
      <Typography variant="caption">
        Records an outflow on this day each month. Leave blank to turn it off.
      </Typography>
      {error && (
        <Typography accessibilityRole="alert">
          Couldn’t save this subscription. Check the details and try again.
        </Typography>
      )}
      <Button
        fullWidth
        label={subscription ? "Save billing day" : "Add subscription"}
        disabled={
          !validDay ||
          (!subscription && (!name.trim() || cents === null || cents <= 0))
        }
        onPress={() => {
          const saved = subscription
            ? setBillingDay(subscription.id, day)
            : cents !== null && addSubscription(name, cents, day);
          if (saved) onSaved();
          else setError(true);
        }}
      />
    </>
  );
}
