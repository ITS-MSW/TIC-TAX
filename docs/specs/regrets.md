# Regrets

Approved.

## The receipt

Regrets answers “How many days would this purchase cost me?” Give the page one live receipt on the violet canvas shared by Home and Runway. Set the item count at the top, line up names and prices in two columns, and put the purchase total below a perforated rule. Under the total, set the days of runway lost in large Space Mono type. Finish with two small rows, “Cash after purchase” and “Invoice needed”. A torn lower edge gives the receipt its silhouette in both themes. The screen scrolls as one piece, including on short phones.

With an empty list, show a short receipt with “No items yet” and the Add item button. Once there are items, extend the receipt to show their impact. Keep Add item and Execute Trade visually distinct. Use the existing PriceTag motion on the changing total and respect reduced motion. Item names can wrap. Amounts and actions must remain readable at narrow widths and larger text sizes.

## Draft and preview

Add item opens the shared sheet with a name and a price in MAD. Accept a trimmed, nonempty name and a positive price with up to two decimal places. After adding, clear the fields and close the sheet. Keep added items in memory for the app session. Back returns to Runway without posting; reopening the receipt restores those items. Support long-press removal and an equivalent labeled accessibility action. Adding and removing items only changes the preview.

Calculate in integer MAD cents and use PriceTag for currency display. Cash after purchase is today's Home capital minus the draft total, including a negative result. Invoice needed is the draft total divided by 0.99 and rounded up to the next cent when necessary.

For days lost, compare the whole days shown by Runway before and after the purchase. Reuse its tax-inclusive monthly subscription burn, 30-day month, rounding and zero floor for coverage. For example, with 3,000 MAD in cash and 3,000 MAD in monthly commitments, a 500 MAD purchase takes coverage from 30 days to 25. The receipt shows 5 days lost, 2,500 MAD left and 505.06 MAD to invoice.

With zero monthly burn, show “No monthly commitments” in the days field and keep the signed cash result visible. If the opening balance is missing, prompt for it on Home and keep the draft total and invoice estimate available. When Home's balance is masked, hide the days and remaining cash from the display and accessibility tree. Loading and error states must never show a fabricated forecast.

## Record the purchase

Execute Trade records one outflow per item using the current ledger's recordTransaction operation. Use the item name as the transaction name and its negative price as the signed amount. Preserve the backlog's Sandbox category on these purchases as an optional transaction field so existing records remain valid. Each successful write updates today's capital and Home activity together. Disable execution for an empty draft, a read-only ledger or a save in progress. Stop on the first rejected write and keep that item and all later items on the receipt. Return to Runway only when the entire list has been recorded.

## Ownership and verification

Runway’s Preview purchase button and the existing `/sandbox` link open the same full-screen receipt with no dock. Real sessions require setup or unlock before either route displays. The receipt owns presentation; the session draft holds outstanding items and clears after a successful execution. LedgerPage owns the canvas, src/lib/runway.ts owns the shared forecast, and src/components/data/capital.ts owns writes. Use the existing sheet, fields, buttons, typography and theme tokens.

Verify the receipt in light and dark appearances, Back, a dock switch and re-entry with a draft, removal, a balance shortfall, zero burn and balance privacy. Follow a recorded purchase through Runway and Home and check that a retry only records outstanding items.
