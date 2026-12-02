export function parseCapital(input: string) {
  const match = /^(-?)(\d+)(?:[.,](\d{1,2}))?$/.exec(input.trim());
  if (!match) return null;
  const [, sign, whole, fraction = ""] = match;
  const cents = Number(sign + whole + fraction.padEnd(2, "0"));
  return Number.isSafeInteger(cents) ? cents : null;
}

export function formatMadCents(cents: number, formatter: Intl.NumberFormat) {
  const display = formatter.format(cents / 100);
  return Number.isSafeInteger(cents)
    ? display.replace(
        /([.,])\d{2}(?=\D*$)/,
        (_, separator: string) =>
          separator + String(Math.abs(cents) % 100).padStart(2, "0"),
      )
    : display;
}

export function capitalInputValue(cents?: number | null) {
  if (cents == null) return "";
  const digits = String(Math.abs(cents)).padStart(3, "0");
  return (cents < 0 ? "-" : "") + digits.slice(0, -2) + "." + digits.slice(-2);
}
