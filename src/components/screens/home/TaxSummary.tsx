import { useState } from "react";
import { Pressable, View } from "react-native";
import type { LedgerData } from "@/src/components/data/schema";
import { useCurrency } from "@/src/components/data/currency";
import { localDay } from "@/src/components/data/subscriptionSchedule";
import {
  quarters,
  quarterStatus,
  payMonth,
  spendable,
  reserved,
} from "@/src/components/data/ledger/taxes";
import { PriceTag, formatPrice } from "@/src/components/ui/PriceTag";
import { Sheet } from "@/src/components/ui/Sheet";
import { Button } from "@/src/components/ui/Button";
import { Typography } from "@/src/components/ui/Typography";
import { PaymentForm } from "./TaxPayment";
import { EmptyState } from "@/src/components/ui/EmptyState";
import { ReceiptIcon } from "phosphor-react-native/src/icons/Receipt";

export function TaxSummary({
  data,
  hidden,
}: {
  data: LedgerData;
  hidden: boolean;
}) {
  const [open, setOpen] = useState(false),
    [id, select] = useState(""),
    [pay, setPay] = useState(false);
  const { usdRate } = useCurrency();
  const groups = quarters(data.transactions),
    q = groups.find((item) => item.id === id);
  const today = localDay(new Date());
  function close() {
    setOpen(false);
    select("");
    setPay(false);
  }
  return (
    <>
      <View className="flex-row justify-around gap-gap px-page">
        <View className="items-center">
          <Typography variant="caption">Spendable</Typography>
          {hidden ? (
            <Typography accessibilityLabel="Balance hidden">••••</Typography>
          ) : (
            <PriceTag cents={spendable(data)!} variant="label" />
          )}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            hidden
              ? "Reserved for tax, hidden"
              : "Reserved for tax, " + formatPrice(reserved(data), usdRate)
          }
          disabled={hidden}
          onPress={() => setOpen(true)}
          className="min-h-control items-center"
        >
          <Typography variant="caption">Reserved for tax ›</Typography>
          {hidden ? (
            <Typography>••••</Typography>
          ) : (
            <PriceTag cents={reserved(data)} variant="label" />
          )}
        </Pressable>
      </View>
      <Sheet
        visible={open && !hidden}
        title={q ? q.id : "Quarterly tax"}
        onClose={close}
      >
        {q ? (
          pay ? (
            <PaymentForm quarter={q} onDone={() => setPay(false)} />
          ) : (
            <>
              <Button
                secondary
                label="All quarters"
                onPress={() => select("")}
              />
              <Typography variant="caption">
                {quarterStatus(q, today)} · Pay {payMonth(q.id)}
              </Typography>
              {(
                [
                  ["Assessed", q.assessed],
                  ["Paid", q.paid],
                  ["Remaining", q.outstanding],
                  ...(q.excess ? [["Paid in excess", q.excess]] : []),
                ] as [string, number][]
              ).map(([label, cents]) => (
                <View key={label} className="flex-row justify-between gap-gap">
                  <Typography>{label}</Typography>
                  <PriceTag cents={cents} variant="label" />
                </View>
              ))}
              {q.outstanding > 0 && (
                <Button label="Record payment" onPress={() => setPay(true)} />
              )}
              {q.rows.map((row) => (
                <View key={row.id} className="border-t border-edge/30 py-2">
                  <Typography>
                    {row.name}
                    {row.reversed ? " · Reversed" : ""}
                  </Typography>
                  <Typography variant="caption">
                    {row.date} ·{" "}
                    {row.assessment
                      ? row.assessment.bps / 100 +
                        "% of " +
                        formatPrice(row.amountCents, usdRate)
                      : "Payment"}
                  </Typography>
                  <PriceTag
                    cents={row.assessment?.cents ?? -row.amountCents}
                    variant="label"
                  />
                </View>
              ))}
            </>
          )
        ) : !groups.length ? (
          <EmptyState glyph={ReceiptIcon} message="No inflow tax recorded yet" />
        ) : (
          [true, false].map((outstanding) => {
            const section = groups.filter(
              (item) => item.outstanding > 0 === outstanding,
            );
            return section.length ? (
              <View key={String(outstanding)} className="gap-gap">
                <Typography variant="label">
                  {outstanding ? "Outstanding" : "History"}
                </Typography>
                {section.map((item) => (
                  <Pressable
                    key={item.id}
                    accessibilityRole="button"
                    onPress={() => select(item.id)}
                    className="min-h-control flex-row items-center justify-between gap-gap"
                  >
                    <View>
                      <Typography>{item.id}</Typography>
                      <Typography variant="caption">
                        {quarterStatus(item, today)} · Pay {payMonth(item.id)}
                      </Typography>
                    </View>
                    <PriceTag
                      cents={item.excess || item.outstanding}
                      variant="label"
                    />
                  </Pressable>
                ))}
              </View>
            ) : null;
          })
        )}
      </Sheet>
    </>
  );
}
