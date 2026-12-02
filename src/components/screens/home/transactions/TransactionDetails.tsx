import { useState } from "react";
import { ScrollView, View } from "react-native";
import type { Transaction } from "@/src/components/data/schema";
import { Button } from "@/src/components/ui/Button";
import { PriceTag } from "@/src/components/ui/PriceTag";
import { Typography } from "@/src/components/ui/Typography";
import { openInvoice } from "@/src/lib/invoice";
import { reverseTransaction } from "@/src/components/data/capital";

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
  const [confirm,setConfirm]=useState(false);
  const [failure,setFailure]=useState("");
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
      {item.service && <Typography variant="caption">Scheduled service · {item.date?.slice(0,7)}</Typography>}
      {item.category && <Typography variant="caption">{item.category}</Typography>}
      {item.reversed ? <Typography>Reversed · {item.reversed.date}</Typography> : confirm ? <>
        <Typography>This removes the posting from its original day. No money moves.</Typography>
        <Button label="Confirm reversal" onPress={() => setFailure(reverseTransaction(item.id) ?? "")} />
        <Button secondary label="Cancel" onPress={()=>setConfirm(false)} />
        {!!failure && <Typography accessibilityRole="alert">{failure}</Typography>}
      </> : <Button secondary label="Reverse transaction" onPress={()=>setConfirm(true)} />}
    </ScrollView>
  );
}
