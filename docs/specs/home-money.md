# Home money display and transactions

The [quarterly tax spec](quarterly-inflow-tax.md) adds per-inflow tax and masked spendable/reserve summaries. [Reversed postings](transaction-reversal.md) remain in full history, not the active preview.

Approved. This revision updates the Home preview, transaction icons and sheet-only frost described in the Home and design-system specs.

## Transactions

Home previews the eight newest transactions on a solid, borderless theme surface. Use a regular-weight, caption-sized heading. The preview can scroll within the fixed Home layout on short screens. See all opens the full virtualized history in the existing frosted sheet. Remove the preview's blur target from Home.

Client work is the sole inflow category. Keep the payment name editable and use one incoming-arrow icon for all inflows, including historical records and inflow presets. Hide the inflow icon picker. Use filled Phosphor glyphs for outflows in the action, picker, presets and both history views. Keep bundled merchant logos for branded outflows.

Extend the existing Mirage JSON with more than three preview pages of history. Include repeating merchants, client payments with distinct descriptions, cent amounts, large amounts and long names. Preserve the empty, loading and error scenarios.

## Prices and currency

Store and edit all ledger amounts in integer MAD cents. The Home toolbar switches the display between MAD (default) and USD ($) in one tap. Entries and balance edits explicitly label their input unit as MAD in either display mode.

The reusable `PriceTag` in `src/components/ui/` owns display formatting, including sign, three-digit grouping, two decimals and currency. Use the same formatter for chart accessibility values. Cover the balance, change, both transaction lists and the component catalog. Only the balance opts into rolling digits when its value changes. Each changed position slides its old and new glyph one line over 160 ms with ease-out. Keep grouping and currency marks stationary, animate changed digits with transforms on the UI thread, and honor reduced motion. Static prices do no animation work.

Request the [open MAD endpoint](https://open.er-api.com/v6/latest/MAD) without sending any ledger data. Use its USD reference rate for display, round at presentation, and reuse the rate until its advertised refresh time. The original inline rate credit has been removed. Placement of the provider’s required attribution is pending. Offline or without a valid rate, show MAD and disable conversion. Restore availability on reconnect. The ledger works independently of the exchange service.

The eye button immediately replaces the balance and its change on hide. Fade the incoming mask or revealed values into the same space over 140 ms with ease-out. Reduced motion uses static digits and a brief opacity transition. Hide numeric endpoints from the chart's accessibility label while masked. Keep transaction amounts visible and preserve the mask across currency changes.
