import { Directory, File, Paths } from "expo-file-system";
import { Platform } from "react-native";
import type { Invoice } from "@/src/components/data/schema";
import { invoiceTypes } from "./invoiceTypes";

const cache = new Directory(Paths.cache, "transaction-invoices");
let sequence = 0;

export async function pickInvoice(): Promise<Invoice | null> {
  const { result, canceled } = await File.pickFileAsync({
    mimeTypes: Object.keys(invoiceTypes),
  });
  if (canceled) return null;
  const name = result.name;
  const mimeType = result.type;
  const extension = invoiceTypes[mimeType];
  if (!extension) throw new Error("Choose a PDF or receipt image.");
  cache.create({ idempotent: true });
  const copy = new File(cache, `${Date.now()}-${++sequence}.${extension}`);
  // The iOS picker returns a temporary copy. Android returns the original document URI.
  try {
    if (Platform.OS === "ios") await result.move(copy);
    else await result.copy(copy);
  } catch (error) {
    if (copy.exists) copy.delete();
    throw error;
  }
  return { name, uri: copy.uri, mimeType };
}

export function releaseInvoice(invoice: Invoice) {
  const file = new File(invoice.uri);
  if (file.parentDirectory.uri === cache.uri && file.exists) file.delete();
}

export function openInvoice(invoice: Invoice) {
  return new File(invoice.uri).preview({
    title: invoice.name,
    mimeType: invoice.mimeType,
  });
}
