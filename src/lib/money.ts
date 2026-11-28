export function parseCapital(input: string) {
  const match = /^(-?)(\d+)(?:[.,](\d{1,2}))?$/.exec(input.trim());
  if (!match) return null;
  const [, sign, whole, fraction = ""] = match;
  const cents = Number(sign + whole + fraction.padEnd(2, "0"));
  return Number.isSafeInteger(cents) ? cents : null;
}

export function capitalInputValue(cents?: number | null) {
  return cents == null ? "" : (cents / 100).toFixed(2);
}
