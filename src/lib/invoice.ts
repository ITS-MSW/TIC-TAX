import { Directory, File, Paths } from "expo-file-system";
import { uuid } from "expo";
import { Platform } from "react-native";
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

async function importInvoice(
  source: File,
  name: string,
  mimeType: string,
  durable: boolean,
): Promise<Invoice> {
  const type = mimeType.toLowerCase().replace(/^image\/jpg$/, "image/jpeg");
  if (!Object.hasOwn(invoiceTypes, type))
    throw Error("Choose a PDF or receipt image.");
  const size = source.size;
  const dir = durable ? documents() : cache;
  dir.create({ idempotent: true });
  const id = uuid.v4() + "." + invoiceTypes[type];
  const copy = new File(dir, id);
  if (durable) active.add(id);
  try {
    await source.copy(copy);
    if (!copy.exists || !copy.size || (size > 0 && copy.size !== size))
      throw Error("Incomplete attachment.");
    return {
      name,
      mimeType: type,
      uri: durable ? id : copy.uri,
    };
  } catch (error) {
    active.delete(id);
    if (copy.exists) copy.delete();
    throw error;
  }
}

export async function pickInvoice(
  durable: boolean,
  stillActive: () => boolean,
): Promise<Invoice | null> {
  const { getDocumentAsync } = await import("expo-document-picker");
  const result = await getDocumentAsync({
    type: Object.keys(invoiceTypes),
    copyToCacheDirectory: Platform.OS === "ios",
  });
  if (result.canceled || !stillActive()) return null;
  const asset = result.assets[0];
  const source = new File(asset.uri);
  return importInvoice(source, asset.name, asset.mimeType ?? source.type, durable);
}

export async function pickInvoicePhoto(
  durable: boolean,
  stillActive: () => boolean,
): Promise<Invoice | null> {
  const { launchImageLibraryAsync } = await import("expo-image-picker");
  const result = await launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsEditing: false,
    quality: 1,
  });
  const asset = result.canceled ? null : result.assets[0];
  if (!asset || !stillActive()) return null;
  const source = new File(asset.uri);
  const mimeType = source.type || asset.mimeType;
  if (!mimeType?.startsWith("image/")) throw Error("Choose a receipt image.");
  return importInvoice(
    source,
    asset.fileName ?? source.name,
    mimeType,
    durable,
  );
}

export function verifyInvoice(invoice: Invoice) {
  if (!relative.test(invoice.uri) || !resolve(invoice).exists)
    throw Error("Attachment unavailable.");
}
export function checkSavedInvoice(invoice: Invoice) {
  const file = resolve(invoice);
  if (
    (!relative.test(invoice.uri) && file.parentDirectory.uri !== cache.uri) ||
    !file.exists
  )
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
  checkSavedInvoice(invoice);
  const file = resolve(invoice);
  return file.preview({ title: invoice.name, mimeType: invoice.mimeType });
}
