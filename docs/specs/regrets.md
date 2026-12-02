# Purchase preview

Approved.

## Sheet over Runway

Preview purchase opens one sheet over Runway without pushing a page or changing the dock. Keep the shared drag handle and Close button on the right. Start an empty draft with inline item entry. For a populated draft, lead with days lost and the before/after runway, then cash after purchase and invoice needed. List each item’s name and exact price with a visible, labeled Remove action. Add item opens the fields in this same sheet.

Give the open sheet a stable height across editor, summary and item-count changes. Let it fit the available space above the keyboard. Keep the header, total and Execute Trade stationary while the body scrolls. Let labels wrap and controls remain reachable with the keyboard open, on narrow screens and with large text. Close, backdrop tap, system Back and swipe dismiss without posting or clearing added items. The legacy `/sandbox` link opens the same sheet over Runway after the existing access gate.

## Forecast

Calculate in integer MAD cents and use PriceTag for currency display. Cash after purchase is today's Home capital minus the draft total, including a negative result. Invoice needed is the draft total divided by 0.99 and rounded up to the next cent when necessary.

For days lost, compare the whole days shown by Runway before and after the purchase. Reuse its tax-inclusive monthly subscription burn, 30-day month, rounding and zero floor for coverage. For example, with 3,000 MAD in cash and 3,000 MAD in monthly commitments, a 500 MAD purchase takes coverage from 30 days to 25. The receipt shows 5 days lost, 2,500 MAD left and 505.06 MAD to invoice.

With zero monthly burn, show “No monthly commitments” in the days field and keep the signed cash result visible. If the opening balance is missing, prompt for it on Home and keep the draft total and invoice estimate available. When Home's balance is masked, hide the days and remaining cash from the display and accessibility tree. Loading and error states must never show a fabricated forecast.

## Draft and execution

Require a trimmed name and a positive MAD price with at most two decimal places. Reject totals whose invoice estimate cannot be represented safely. Adding and removing items changes only the session draft. Executing records one Sandbox outflow per item through `recordTransaction`, updating Home and Runway together. Disable execution for an empty or read-only ledger draft. On rejection, keep only the failed item and later items and show a retry message. Close the sheet and clear the draft only on full success.

Verify add, remove, dismissal, re-entry and execution on iOS, including Home and Runway reconciliation and the legacy deep link. Test partial rejection and stale submissions against the draft store.
