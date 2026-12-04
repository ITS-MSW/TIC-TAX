import { useState } from "react";
import { operationKey } from "@/src/components/data/capital";
import { PaperclipIcon } from "phosphor-react-native/src/icons/Paperclip";
import { XIcon } from "phosphor-react-native/src/icons/X";
import { Pressable, View } from "react-native";
import { useInvoiceDraft } from "./useInvoiceDraft";
import type {
  Invoice,
  TransactionPreset,
  SubscriptionTaxRate,
} from "@/src/components/data/schema";
import { capitalInputValue, parseCapital } from "@/src/lib/money";
import { Button } from "@/src/components/ui/Button";
import { ReceiptChoices } from "./ReceiptChoices";
import { Sheet } from "@/src/components/ui/Sheet";
import { SegmentedChoice } from "@/src/components/ui/SegmentedChoice";
import { Input } from "@/src/components/ui/Input";
import { Typography } from "@/src/components/ui/Typography";
import { Carousel } from "@/src/components/ui/Carousel";
import { PresetCarousel } from "./PresetCarousel";
import {
  TransactionIcon,
  transactionIcons,
} from "@/src/components/base/transactions/TransactionIcon";

import { TaxRateChoice } from "@/src/components/ui/TaxRateChoice";
import { formatPrice } from "@/src/components/ui/PriceTag";
import { assessment } from "@/src/components/data/ledger/taxes";

type Draft = Omit<TransactionPreset, "id">;
type Props = {
  inflowEntry: boolean;
  initial?: TransactionPreset;
  presets?: readonly TransactionPreset[];
  onSave: (
    draft: Draft,
    key: string,
    details?: {
      clientName?: string;
      invoice?: Invoice;
      rate?: SubscriptionTaxRate;
    },
  ) => boolean;
  onRemove?: () => boolean;
};

export function TransactionForm({
  initial,
  inflowEntry,
  presets,
  onSave,
  onRemove,
}: Props) {
  const [key] = useState(operationKey);
  const [rate, setRate] = useState<SubscriptionTaxRate>(1);
  const [name, setName] = useState(
    initial?.name ?? (inflowEntry ? "Client work" : ""),
  );
  const [icon, setIcon] = useState(
    initial?.isInflow ? "General" : (initial?.icon ?? "General"),
  );
  const [amount, setAmount] = useState(capitalInputValue(initial?.amountCents));
  const [isInflow, setIsInflow] = useState(initial?.isInflow ?? inflowEntry);
  const [clientName, setClientName] = useState("");
  const attachment = useInvoiceDraft();
  const [attachmentPicker, setAttachmentPicker] = useState(false);
  const [error, setError] = useState(false);
  const cents = parseCapital(amount);
  const isEntry = presets !== undefined;
  const validAmount = cents !== null && cents > 0;
  const valid = !!name.trim() && (validAmount || (!isEntry && !amount.trim()));
  return (
    <>
      {!!presets?.length && (
        <View className="gap-gap">
          <Typography variant="label">Use a preset</Typography>
          <PresetCarousel
            presets={presets}
            action="Use"
            onPick={(preset) => {
              setName(preset.name);
              setIcon(preset.icon);
              setAmount(capitalInputValue(preset.amountCents));
              setError(false);
            }}
          />
        </View>
      )}
      {!isEntry && (
        <SegmentedChoice
          label="Preset direction"
          options={["Inflow", "Outflow"]}
          value={isInflow ? "Inflow" : "Outflow"}
          onChange={(value) => setIsInflow(value === "Inflow")}
        />
      )}
      <Input
        placeholder={isInflow ? "e.g. Client work" : "e.g. Coffee"}
        label="Name"
        value={name}
        onChangeText={setName}
      />
      {inflowEntry && (
        <Input
          label="Client name (optional)"
          placeholder="e.g. Atlas Studio"
          value={clientName}
          onChangeText={setClientName}
        />
      )}
      <View className="flex-row gap-gap" style={{ alignItems: "flex-end" }}>
        <View className="flex-1">
          <Input
            placeholder="0.00"
            label={isEntry ? "Amount (MAD)" : "Usual amount (optional, MAD)"}
            keyboardType="decimal-pad"
            value={amount}
            onChangeText={setAmount}
          />
        </View>
        {isEntry && (
          <View className="flex-row gap-gap">
            <Button
              isIconOnly
              secondary={!attachment.invoice}
              icon={PaperclipIcon}
              accessibilityLabel={
                attachment.invoice
                  ? `Replace invoice: ${attachment.invoice.name}`
                  : "Attach invoice"
              }
              loading={attachment.picking}
              onPress={() => setAttachmentPicker(true)}
            />
            {attachment.invoice && (
              <Button
                isIconOnly
                secondary
                icon={XIcon}
                accessibilityLabel="Remove invoice"
                disabled={attachment.picking}
                onPress={attachment.remove}
              />
            )}
          </View>
        )}
      </View>
      {inflowEntry && isEntry && (
        <>
          <TaxRateChoice label="Inflow tax" value={rate} onChange={setRate} />
          {cents !== null && cents > 0 && (
            <Typography variant="caption">
              Reserve · {formatPrice(assessment(cents, rate).cents, null)}
            </Typography>
          )}
        </>
      )}
      <Sheet
        visible={attachmentPicker}
        title="Attach receipt"
        onClose={() => setAttachmentPicker(false)}
      >
        <ReceiptChoices
          onPhoto={() => { setAttachmentPicker(false); void attachment.choosePhoto(); }}
          onBrowse={() => { setAttachmentPicker(false); void attachment.choose(); }}
          onReuse={invoice => { attachment.reuse(invoice); setAttachmentPicker(false); }}
        />
      </Sheet>
      {attachment.error && (
        <Typography accessibilityRole="alert">
          Couldn’t attach this file. Choose a PDF or receipt image.
        </Typography>
      )}
      {!isInflow && (
        <View className="gap-gap">
          <Typography variant="label">Icon</Typography>
          <Carousel
            accessibilityRole="radiogroup"
            accessibilityLabel="Transaction icon"
            data={transactionIcons}
            keyExtractor={(key) => key}
            extraData={icon}
            renderItem={({ item: key }) => (
              <Pressable
                accessibilityRole="radio"
                accessibilityLabel={key}
                aria-checked={key === icon}
                onPress={() => setIcon(key)}
                className={`rounded-inner p-1 ${key === icon ? "bg-primary" : ""}`}
              >
                <TransactionIcon name={key} />
              </Pressable>
            )}
          />
        </View>
      )}
      {error && (
        <Typography accessibilityRole="alert">
          Couldn’t save. Check the amount and try again.
        </Typography>
      )}
      <Button
        label={isEntry ? "Save transaction" : "Save preset"}
        fullWidth
        disabled={!valid || attachment.picking}
        onPress={() => {
          const saved = onSave(
            {
              name: name.trim(),
              icon: isInflow ? "Work" : icon,
              amountCents: cents,
              isInflow,
            },
            key,
            isEntry
              ? {
                  clientName,
                  invoice: attachment.invoice ?? undefined,
                  rate: inflowEntry ? rate : undefined,
                }
              : undefined,
          );
          if (saved) attachment.transfer();
          setError(!saved);
        }}
      />
      {onRemove && (
        <Button
          label="Remove preset"
          secondary
          fullWidth
          onPress={() => setError(!onRemove())}
        />
      )}
    </>
  );
}
