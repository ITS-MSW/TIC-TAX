import type { Invoice } from "@/src/components/data/schema";
import { invoiceTypes } from "./invoiceTypes";

export function finishInvoice(_invoice: Invoice) {}
export function verifyInvoice(_invoice: Invoice) {
  throw Error("Native ledger required.");
}
export function collectInvoices() {}
export function pickInvoice(): Promise<Invoice | null> {
  return new Promise((resolve, reject) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = Object.keys(invoiceTypes).join(",");
    input.oncancel = () => resolve(null);
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) return resolve(null);
      if (!Object.hasOwn(invoiceTypes, file.type))
        return reject(new Error("Choose a PDF or receipt image."));
      resolve({
        name: file.name,
        uri: URL.createObjectURL(file),
        mimeType: file.type,
      });
    };
    input.click();
  });
}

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
