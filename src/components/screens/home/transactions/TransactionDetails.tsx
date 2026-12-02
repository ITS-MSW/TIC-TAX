import { useState } from "react";
import { ScrollView, View } from "react-native";
import type { Transaction } from "@/src/components/data/schema";
import { Button } from "@/src/components/ui/Button";
import { PriceTag, formatPrice } from "@/src/components/ui/PriceTag";
import { Typography } from "@/src/components/ui/Typography";
import { openInvoice } from "@/src/lib/invoice";
import { reverseTransaction, useCapital } from "@/src/components/data/capital";
import { quarters, quarterOf } from "@/src/components/data/ledger/taxes";

const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: "long" });

export function TransactionDetails({
  item,
  goBack,
}: {
  item: Transaction;
  goBack?: () => void;
}) {
  const [error, setError] = useState(false);
  const { invoice } = item;
  const { data } = useCapital();
  const q =
    item.assessment && item.date
      ? quarters(data.transactions).find((q) => q.id === quarterOf(item.date!))
      : undefined;
  const [confirm, setConfirm] = useState(false);
  const [failure, setFailure] = useState("");
  return (
    <ScrollView contentContainerClassName="gap-gap px-page pb-page pt-gap">
      {goBack && <Button secondary label="Back to history" onPress={goBack} />}
      <Typography variant="heading">{item.name}</Typography>
      <PriceTag
        cents={item.amountCents}
        signed
        tone={item.amountCents > 0 ? "inflow" : "outflow"}
      />
      <Typography>
        {item.date
          ? dateFormat.format(new Date(item.date + "T12:00:00"))
          : "Date unavailable"}
      </Typography>
      {item.assessment && (
        <Typography>
          Inflow tax · {item.assessment.bps / 100}% ·{" "}
          {formatPrice(item.assessment.cents, null)} · {q?.id}
        </Typography>
      )}
      {item.paymentQuarter && (
        <Typography>Payment for {item.paymentQuarter}</Typography>
      )}
      {item.tax && (
        <View className="flex-row items-center gap-gap">
          <Typography variant="caption">
            Included tax ({item.tax.rate}%)
          </Typography>
          <PriceTag cents={item.tax.cents} variant="label" />
        </View>
      )}
      {item.clientName && <Typography>Client · {item.clientName}</Typography>}
      {invoice && (
        <>
          <Typography variant="caption">{invoice.name}</Typography>
          <Button
            secondary
            label="Open invoice"
            onPress={async () => {
              setError(false);
              try {
                await openInvoice(invoice);
              } catch {
                setError(true);
              }
            }}
          />
          {error && (
            <Typography accessibilityRole="alert">
              Couldn’t open this invoice.
            </Typography>
          )}
        </>
      )}
      {item.service && (
        <Typography variant="caption">
          Scheduled service · {item.date?.slice(0, 7)}
        </Typography>
      )}
      {item.category && (
        <Typography variant="caption">{item.category}</Typography>
      )}
      {item.reversed ? (
        <Typography>Reversed · {item.reversed.date}</Typography>
      ) : confirm ? (
        <>
          <Typography>
            {item.paymentQuarter
              ? "Correct this record only if the money was never paid. This is not a refund."
              : "This removes the posting from its original day. No money moves."}
          </Typography>
          {q && item.assessment && (
            <Typography>
              {q.id} reserve decreases by{" "}
              {formatPrice(
                Math.min(q.outstanding, item.assessment.cents),
                null,
              )}
              .
            </Typography>
          )}
          <Button
            label="Confirm reversal"
            onPress={() => setFailure(reverseTransaction(item.id) ?? "")}
          />
          <Button secondary label="Cancel" onPress={() => setConfirm(false)} />
          {!!failure && (
            <Typography accessibilityRole="alert">{failure}</Typography>
          )}
        </>
      ) : (
        <Button
          secondary
          label={
            item.paymentQuarter
              ? "Correct mistaken payment"
              : "Reverse transaction"
          }
          onPress={() => setConfirm(true)}
        />
      )}
    </ScrollView>
  );
}
