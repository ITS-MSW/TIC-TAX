import { useState } from "react";
import { Keyboard } from "react-native";
import { recordPayment, operationKey } from "@/src/components/data/capital";
import type { Payment } from "@/src/components/data/ledger/actions";
import type { Quarter } from "@/src/components/data/ledger/taxes";
import { validDate } from "@/src/components/data/ledger/money";
import { localDay } from "@/src/components/data/subscriptionSchedule";
import { parseCapital, capitalInputValue } from "@/src/lib/money";
import { Input } from "@/src/components/ui/Input";
import { formatPrice } from "@/src/components/ui/PriceTag";
import { Button } from "@/src/components/ui/Button";
import { Typography } from "@/src/components/ui/Typography";

export function PaymentForm({
  quarter: q,
  onDone,
}: {
  quarter: Quarter;
  onDone: () => void;
}) {
  const today = localDay(new Date());
  const [amount, setAmount] = useState(capitalInputValue(q.outstanding)),
    [date, setDate] = useState(today);
  const [review, setReview] = useState<{ payment: Payment; key: string }>();
  const [error, setError] = useState("");
  const cents = parseCapital(amount);
  const valid =
    cents !== null &&
    cents > 0 &&
    cents <= q.outstanding &&
    validDate(date) &&
    date <= today;
  return (
    <>
      <Typography variant="caption">
        Remaining · {formatPrice(q.outstanding, null)}
      </Typography>
      {review &&
      (q.assessed !== review.payment.assessed ||
        q.paid !== review.payment.paid) ? (
        <>
          <Typography accessibilityRole="alert">
            The quarter changed. Review the remaining balance before confirming.
          </Typography>
          <Button
            label="Review revised balance"
            onPress={() => {
              setReview(undefined);
              setError("");
              setAmount(capitalInputValue(q.outstanding));
            }}
          />
        </>
      ) : review ? (
        <>
          <Typography>
            Was {formatPrice(review.payment.cents, null)} paid for{" "}
            {review.payment.quarter} on {review.payment.date}?
          </Typography>
          <Button
            label="Confirm amount paid"
            onPress={() => {
              const issue = recordPayment(review.payment, review.key);
              if (!issue) return onDone();
              setError(issue);
            }}
          />
        </>
      ) : (
        <>
          <Input
            label="Amount paid (MAD)"
            placeholder="0.00"
            value={amount}
            keyboardType="decimal-pad"
            onChangeText={setAmount}
          />
          <Input
            label="Payment date (YYYY-MM-DD)"
            placeholder="YYYY-MM-DD"
            value={date}
            onChangeText={setDate}
          />
          <Button
            label="Review payment"
            disabled={!valid}
            onPress={() => {
              if (!valid) return;
              Keyboard.dismiss();
              setError("");
              setReview({
                key: operationKey(),
                payment: {
                  type: "payment",
                  cents,
                  date,
                  quarter: q.id,
                  assessed: q.assessed,
                  paid: q.paid,
                },
              });
            }}
          />
        </>
      )}
      {error && <Typography accessibilityRole="alert">{error}</Typography>}
      <Button secondary label="Cancel" onPress={onDone} />
    </>
  );
}
