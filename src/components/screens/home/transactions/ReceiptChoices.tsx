import { useCapital } from "@/src/components/data/capital";
import type { Invoice } from "@/src/components/data/schema";
import { Button } from "@/src/components/ui/Button";
import { Typography } from "@/src/components/ui/Typography";

export function ReceiptChoices({
  onPhoto,
  onBrowse,
  onReuse,
}: {
  onPhoto: () => void;
  onBrowse: () => void;
  onReuse: (invoice: Invoice) => void;
}) {
  const { data } = useCapital();
  const receipts = new Map<string, { name: string; invoice: Invoice }>();
  for (const { name, invoice } of data.transactions) {
    if (invoice && !receipts.has(invoice.uri))
      receipts.set(invoice.uri, { name, invoice });
  }
  return (
    <>
      <Button fullWidth label="Choose a photo" onPress={onPhoto} />
      <Button fullWidth secondary label="Browse files" onPress={onBrowse} />
      {receipts.size > 0 && (
        <Typography variant="label">Reuse a receipt</Typography>
      )}
      {Array.from(receipts.values(), ({ name, invoice }) => (
        <Button
          key={invoice.uri}
          fullWidth
          secondary
          label={`${name} · ${invoice.name}`}
          onPress={() => onReuse(invoice)}
        />
      ))}
    </>
  );
}
