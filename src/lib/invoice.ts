import { Directory, File, Paths } from "expo-file-system";
import { uuid } from "expo";
import type { Invoice, Transaction } from "@/src/components/data/schema";
import { invoiceTypes } from "./invoiceTypes";
import { privateDirectory } from "@/src/components/data/ledger/directory";

const cache = new Directory(Paths.cache, "transaction-invoices");
const documents = () => new Directory(privateDirectory(), "attachments");
const active = new Set<string>();
const relative = /^[a-f0-9-]{36}\.(pdf|jpg|png|webp|heic|heif)$/;
const resolve = (invoice: Invoice) =>
  relative.test(invoice.uri)
    ? new File(documents(), invoice.uri)
    : new File(invoice.uri);

export async function pickInvoice(
  durable: boolean,
  stillActive: () => boolean,
): Promise<Invoice | null> {
  const { result, canceled } = await File.pickFileAsync({
    mimeTypes: Object.keys(invoiceTypes),
  });
  if (canceled || !stillActive()) return null;
  const extension = invoiceTypes[result.type];
  if (!extension) throw Error("Choose a PDF or receipt image.");
  const dir = durable ? documents() : cache;
  dir.create({ idempotent: true });
  const id = uuid.v4() + "." + extension;
  const copy = new File(dir, id);
  if (durable) active.add(id);
  try {
    const size = result.size;
    await result.copy(copy);
    if (!copy.exists || !copy.size || (size > 0 && size !== copy.size))
      throw Error("Incomplete attachment.");
    return {
      name: result.name,
      mimeType: result.type,
      uri: durable ? id : copy.uri,
    };
  } catch (error) {
    active.delete(id);
    if (copy.exists) copy.delete();
    throw error;
  }
}
export function verifyInvoice(invoice: Invoice) {
  if (!relative.test(invoice.uri) || !resolve(invoice).exists)
    throw Error("Attachment unavailable.");
}
export function collectInvoices(rows: readonly Transaction[]) {
  const dir = documents();
  if (!dir.exists) return;
  const keep = new Set([...active, ...rows.map((row) => row.invoice?.uri)]);
  for (const file of dir.list()) {
    if (
      file instanceof File &&
      relative.test(file.name) &&
      !keep.has(file.name)
    )
      file.delete();
  }
}
export function releaseInvoice(invoice: Invoice) {
  if (relative.test(invoice.uri)) {
    active.delete(invoice.uri);
    return;
  }
  const file = resolve(invoice);
  if (file.parentDirectory.uri === cache.uri && file.exists) file.delete();
}
export function finishInvoice(invoice: Invoice) {
  active.delete(invoice.uri);
}
export function openInvoice(invoice: Invoice) {
  const file = resolve(invoice);
  if (!file.exists) throw Error("Attachment unavailable.");
  return file.preview({ title: invoice.name, mimeType: invoice.mimeType });
}
