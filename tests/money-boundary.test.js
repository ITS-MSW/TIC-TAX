import { expect, test } from "bun:test";
import {
  capitalInputValue,
  parseCapital,
  formatMadCents,
} from "../src/lib/money";
const mad = new Intl.NumberFormat("fr-MA", {
  style: "currency",
  currency: "MAD",
  currencyDisplay: "code",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

test("payment drafts and MAD confirmations never gain a cent near the safe integer limit", () => {
  for (const sign of [-1, 1]) {
    const cents = 9007199254740990 * sign;
    expect(parseCapital(capitalInputValue(cents))).toBe(cents);
    expect(formatMadCents(cents, mad).replace(/\D/g, "")).toBe(
      "9007199254740990",
    );
  }
  expect(capitalInputValue(-19)).toBe("-0.19");
  expect(formatMadCents(-19, mad)).toBe(mad.format(-0.19));
});
