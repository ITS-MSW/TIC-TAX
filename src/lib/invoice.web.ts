import type { Invoice } from "@/src/components/data/schema";
import { invoiceTypes } from "./invoiceTypes";

export function finishInvoice(_invoice: Invoice) {}
export function verifyInvoice(_invoice: Invoice) {
  throw Error("Native ledger required.");
}
export function collectInvoices() {}
function pickFile(
  types: string[],
  stillActive: () => boolean = () => true,
): Promise<Invoice | null> {
  return new Promise((resolve, reject) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = types.join(",");
    input.oncancel = () => resolve(null);
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) return resolve(null);
      if (!types.includes(file.type))
        return reject(new Error("Choose a PDF or receipt image."));
      if (!stillActive()) return resolve(null);
      resolve({
        name: file.name,
        uri: URL.createObjectURL(file),
        mimeType: file.type,
      });
    };
    input.click();
  });
}

export function pickInvoice(_durable: boolean, stillActive: () => boolean) {
  return pickFile(Object.keys(invoiceTypes), stillActive);
}

export function pickInvoicePhoto(
  _durable: boolean,
  stillActive: () => boolean,
) {
  return pickFile(
    Object.keys(invoiceTypes).filter((type) => type.startsWith("image/")),
    stillActive,
  );
}

export function checkSavedInvoice(_invoice: Invoice) {}

export function releaseInvoice(invoice: Invoice) {
  URL.revokeObjectURL(invoice.uri);
}

export async function openInvoice(invoice: Invoice) {
  const link = document.createElement("a");
  link.href = invoice.uri;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.click();
}
