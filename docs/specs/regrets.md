# Purchase preview

Approved.

## Sheet over Runway

Preview purchase opens one sheet over Runway without pushing a page or changing the dock. Keep the shared drag handle and Close button on the right. Start an empty draft with inline item entry. For a populated draft, lead with days lost and the before/after runway, then cash after purchase and invoice needed. List each item’s name and exact price with a visible, labeled Remove action. Add item opens the fields in this same sheet.

Give the open sheet a stable height across editor, summary and item-count changes. Let it fit the available space above the keyboard. Keep the header, total and Execute Trade stationary while the body scrolls. Let labels wrap and controls remain reachable with the keyboard open, on narrow screens and with large text. Close, backdrop tap, system Back and swipe dismiss without posting or clearing added items. The legacy `/sandbox` link opens the same sheet over Runway after the existing access gate.

## Forecast

Use integer MAD cents and PriceTag. Spendable after purchase is today’s spendable minus the draft total, including a negative result. The editable assumed future inflow rate starts at 1%; estimate gross invoice cents as `ceil(cartCents × 10,000 / (10,000 − assumedBps))`. See [quarterly tax](quarterly-inflow-tax.md).

Compare whole Runway days using the same spendable cash and tax-inclusive burn. With 3,070 MAD spendable and 3,000 MAD monthly burn, a 500 MAD purchase takes coverage from 31 to 26 days, leaving 2,570 MAD spendable. At an assumed 10%, the gross invoice estimate is 555.56 MAD.

With zero monthly burn, show “No monthly commitments” in the days field and keep the signed cash result visible. If the opening balance is missing, prompt for it on Home and keep the draft total and invoice estimate available. When Home's balance is masked, hide the days and remaining cash from the display and accessibility tree. Loading and error states must never show a fabricated forecast.

## Draft and execution

Require a trimmed name and a positive MAD price with at most two decimal places. Reject totals whose invoice estimate cannot be represented safely. Adding and removing items changes only the session draft. Executing records one Sandbox outflow per item through `recordTransaction`, updating Home and Runway together. Disable execution for an empty or read-only ledger draft. On rejection, keep only the failed item and later items and show a retry message. Close the sheet and clear the draft only on full success.

Verify add, remove, dismissal, re-entry and execution on iOS, including Home and Runway reconciliation and the legacy deep link. Test partial rejection and stale submissions against the draft store.
