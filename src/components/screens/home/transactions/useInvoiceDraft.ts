import { useEffect, useRef, useState } from "react";
import type { Invoice } from "@/src/components/data/schema";
import {
  finishInvoice,
  pickInvoice,
  pickInvoicePhoto,
  releaseInvoice,
  checkSavedInvoice,
} from "@/src/lib/invoice";
import { mirageEnabled } from "@/src/components/data/capital";

export function useInvoiceDraft() {
  const owned = useRef<Invoice | null>(null);
  const mounted = useRef(false);
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [picking, setPicking] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      if (owned.current) releaseInvoice(owned.current);
      owned.current = null;
    };
  }, []);

  function replace(next: Invoice | null, isBorrowed = false) {
    if (owned.current) releaseInvoice(owned.current);
    owned.current = isBorrowed ? null : next;
    setInvoice(next);
    setError(false);
  }

  async function chooseWith(
    picker: (
      durable: boolean,
      stillActive: () => boolean,
    ) => Promise<Invoice | null>,
  ) {
    setPicking(true);
    setError(false);
    try {
      const next = await picker(!mirageEnabled, () => mounted.current);
      if (next && mounted.current) replace(next);
      else if (next) releaseInvoice(next);
    } catch {
      if (mounted.current) setError(true);
    } finally {
      if (mounted.current) setPicking(false);
    }
  }

  function reuse(next: Invoice) {
    try {
      checkSavedInvoice(next);
      replace(next, true);
    } catch {
      setError(true);
    }
  }

  return {
    invoice,
    picking,
    error,
    choose: () => chooseWith(pickInvoice),
    choosePhoto: () => chooseWith(pickInvoicePhoto),
    reuse,
    remove: () => replace(null),
    transfer: () => {
      if (owned.current) finishInvoice(owned.current);
      owned.current = null;
    },
  };
}
