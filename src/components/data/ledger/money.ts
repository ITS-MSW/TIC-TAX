export function checked(cents: number) {
  if (!Number.isSafeInteger(cents)) throw new Error("Amount is out of range.");
  return cents;
}

export function validDate(date: string) {
  const time = Date.parse(date);
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    Number.isFinite(time) &&
    new Date(time).toISOString().slice(0, 10) === date
  );
}
