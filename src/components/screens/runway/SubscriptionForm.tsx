import { useState } from "react";
import { addSubscription } from "@/src/components/data/capital";
import { Button } from "@/src/components/ui/Button";
import { Input } from "@/src/components/ui/Input";
import { Typography } from "@/src/components/ui/Typography";
import { parseCapital } from "@/src/lib/money";

export function SubscriptionForm({ onSaved }: { onSaved: () => void }) {
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [error, setError] = useState(false);
  const cents = parseCapital(amount);
  return (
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
      {error && (
        <Typography accessibilityRole="alert">
          Couldn’t save this subscription. Check the monthly cost.
        </Typography>
      )}
      <Button
        fullWidth
        label="Add subscription"
        disabled={!name.trim() || cents === null || cents <= 0}
        onPress={() => {
          if (cents !== null && addSubscription(name, cents)) onSaved();
          else setError(true);
        }}
      />
    </>
  );
}
