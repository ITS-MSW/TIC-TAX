# Reverse a mistaken posting

**Approved by MSW, 2026-12-02.** Undo means “this posting was entered in error.” It corrects the local ledger; it does not move money, refund a purchase, cancel a service, or pay a tax authority.

## What the person sees

Open transaction details from the Home preview or See all, then choose **Reverse transaction**. Show the amount, date, name and consequence. For an inflow show the quarter and reserve change; for a payment warn that this corrects a mistaken payment record, not a real refund. Explicit confirmation is required. Dismissing or going Back changes nothing.

After success, omit the row from the eight active recent entries. Keep it in full history marked **Reversed**, with original amount, date, source, attachment, and when the correction was recorded. It cannot be reversed twice. Restate the original business day for financial history; show the correction date separately for audit. A correction is never a second ordinary income or expense in either list or chart. To replace a bad entry, reverse it and enter the correct one.

## One write, every reader

Keep the immutable original. Atomically claim its ID for one linked correction carrying its own ID and recorded date/time. Compute the net effect from effective rows or equivalent atomically updated projections. Retry after interruption returns the existing correction; two simultaneous confirms cannot apply it twice. If saving fails, neither the row nor any balance changes. This action covers posted money; presets, goals, subscription definitions and opening/cash settings are not transactions to erase.

| Reversed row | Effect |
| --- | --- |
| Received inflow | Remove its gross cash and its snapshotted assessment from the original quarter. Recompute that quarter against the payments actually recorded; an excess stays visible there, never a cash refund or an automatic transfer. |
| Ordinary outflow or executed Sandbox item | Restore the recorded cash amount in the books. Remove that expense from its original day's heatmap, ranked group and totals. Other cart items stay posted; do not recreate a draft or erase the source preset. |
| Scheduled subscription charge | Same outflow correction, including the tax paid in that charge. Preserve its service/month posting key. Catch-up skips that month; the recurring service, future burn and next due date are unchanged. |
| Recorded tax payment | Offer **Correct mistaken payment** with the original quarter, payment date and amount. Undo only a payment logged in error: remove its booked cash deduction, its paid allocation and its original-date Taxes spending. Recompute the outstanding amount or excess. Keep both records. Never book a new inflow, assume a real payment came back, or permit undo to clear an actual overpayment. |

Home’s cash, change and affected closes, Analytics, quarter detail, spendable funds and both Runway and its purchase preview must refresh from the same commit. Goal allocations remain exactly as entered, even if funds no longer cover them. Show a shortfall and prevent new funding rather than silently withdrawing from a goal. See the [quarterly calculations and worked correction](quarterly-inflow-tax.md).

## Acceptance

1. With 1,000 MAD opening cash, a 200 MAD goal allocation and a 120 MAD posted purchase, dismiss reversal: cash remains 880 and spending 120. Confirm twice, then relaunch: cash 1,000, spending zero, one reversed row with attachment/details, the goal still 200. Recheck the original day and a range excluding that day.
2. Reverse one item from a multi-item purchase. Only that item disappears from effective spend; the source preset, other rows and goal allocations survive. Compare Runway’s coverage and a still-open purchase preview with the refreshed spendable balance.
3. Reverse a February scheduled charge, then reconcile twice and reopen. No replacement charge for February; the next scheduled month posts once and burn still includes the service.
4. Reverse a paid-quarter inflow and separately correct a mistakenly recorded tax payment. Verify the cash, reserve, excess, spending and audit outcomes in the [tax example](quarterly-inflow-tax.md). A failed write, dismissed confirmation or repeated tap leaves no partial correction.
