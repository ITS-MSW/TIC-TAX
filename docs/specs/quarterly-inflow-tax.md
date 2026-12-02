# Quarterly inflow tax and recorded payments

**Approved by MSW, 2026-12-02.** TIC-TAX should answer “How much have I set aside, for which quarter, and what have I actually paid?” The schedule below is MSW’s personal budgeting rule, not a claim about statutory rates, deadlines or filing obligations. The app records a payment already made; it never sends money.

## Assess each inflow when it is received

Place an **Inflow tax** choice on the received-money form. Reuse the compact segmented picker in [SubscriptionForm](../../src/components/screens/runway/SubscriptionForm.tsx) and its existing [choices](../../src/components/data/schema.ts): **1%, 5%, 10%, 20%**. preselect 1% on a new inflow, always visible and changeable. This is a form default, not a constant for tax calculations. Don’t silently add a 0% or custom rate. Preview the tax amount in MAD before save; show the chosen rate and amount in transaction details after save.

Store gross cents, local received date, chosen rate (basis points: 100, 500, 1,000 or 2,000) and computed tax cents on the same positive posted row. Round down: floor `grossCents × rateBps / 10,000` **per row**, then sum the stored cents. Use exact integer intermediates and reject unrepresentable results. Reopening a quarter or changing a default must not reprice its history. Opening balances, cash adjustments, attachments and unreceived invoices generate no assessment.

Subscription tax is different: it adds tax to a service’s base price, currently defaults to 20%, and rounds the charge’s tax to the nearest cent. Burn and posted service expense retain their tax-inclusive total. Do not feed subscription tax into the income reserve or separate it into a Taxes payment. Ordinary outflows gain no inflow-tax picker.

## Which quarter is due?

Use the immutable local business date of the inflow, not a UTC timestamp or the day the report opens. A payment has its own local date and an explicit target quarter (year plus quarter). A late payment belongs to the selected liability even in another year.

| Received dates, inclusive | Pay month |
| --- | --- |
| January 1 – March 31 | April, same year |
| April 1 – June 30 | July, same year |
| July 1 – September 30 | October, same year |
| October 1 – December 31 | January, **next year** |

Show assessed, paid, remaining and any excess per quarter. Keep accumulating before its pay month; show “Due this month” through the pay month and “Overdue” only from the next local month if a balance remains. Do not invent a particular due day or auto-pay at rollover. Show all outstanding quarters (including accruing and overdue), oldest first; keep settled and overpaid quarters available in history. The next pay month must not obscure an older debt.

## Cash, reserve and spendable funds

- **Cash / Total capital** is actual recorded money: opening and adjustments + gross received inflows − posted cash outflows, including service charges and tax payments. Use effective, non-reversed amounts. Cash may be negative.
- **Reserved for tax** is the sum across quarters of `max(assessed − paid, 0)`. Assessed is the sum of effective inflows’ stored tax cents. Paid is the sum of effective payment rows allocated to *that quarter*. Show `max(paid − assessed, 0)` separately as already paid in excess; do not offset another quarter or create cash.
- **Spendable** is signed cash minus reserved tax. Never subtract both the original assessment and a payment from spendable. Goal earmarks are a separate claim on spendable funds, not ledger spending.

These rules supersede earlier cash-only forecasts and funding limits:

| Screen | Approved behavior |
| --- | --- |
| Home | Keep Total capital and its 30-day cash chart. Beside the balance summary, distinguish signed Spendable from Reserved for tax. Tap the reserve to see the quarter list, contributing inflows and payments. Mask private summary values and accessibility text with the existing eye control. |
| Runway | Forecast from **spendable**, not gross cash. Keep tax-inclusive monthly burn, the 30-day convention, whole-day rounding, selected horizon and zero-burn behavior. Do not subtract earmarked goals or subtract the reserve again in the horizon. |
| Preview purchase (Regrets) | Compare Runway before/after using spendable minus cart cost; label the remainder “Spendable after purchase.” Execution still posts only actual item prices. For “Invoice needed,” propose a visible **assumed future inflow rate** with the same four choices, initially 1%, independently editable in the draft. No prior receipt, blended rate or subscription rate predicts the next payment. Use conservative gross estimate `ceil(cartCents × 10,000 / (10,000 − assumedBps))`; rounding tax down on a real receipt can leave a cent extra. At 10%, a 500 MAD draft estimates 555.56 MAD. No receivable, reserve or posting is created by this estimate. Replace the implicit division by 99 in [purchaseDraft](../../src/components/screens/regrets/purchaseDraft.ts), including its validation, examples and tests. |
| Analytics and goals | An assessment is not spending. Only an effective tax-payment outflow contributes, on its **payment date**, once to total and daily heatmap and once to a dedicated **Taxes** breakdown group. Group by payment kind, not a name that an ordinary merchant could share. Drill-down shows dates, amounts and target quarters. Available to allocate = spendable − sum of current goal allocations. If negative, show the shortfall, allow releases and block increases; never rewrite allocations. |

## Confirm an actual payment

From a quarter with money outstanding, choose **Record payment**. prefill the remaining amount, allow a positive partial amount up to the outstanding cents, and default the payment date to today with an option to choose the actual past local date. Confirmation repeats the quarter, exact amount and payment date and asks whether that amount **was paid**. Dismissal, opening the sheet or entering the pay month does nothing. There is no “zero the counter” mutation.

On confirmation re-read the quarter under the same write lock. If the balance or selection changed, show the revised position and require fresh confirmation rather than silently reducing the amount. At zero do nothing. Commit one dated negative cash posting of kind tax payment, category **Taxes**, linked to that quarter with the operation key. Paid is derived from these rows, not a second editable counter. A retry of a completed key acknowledges the same row even after a lost response; distinct stale confirmations cannot pay more than confirmed/outstanding. Keep original income rows. A payment of P within the outstanding amount lowers cash and reserve by P; spendable is unchanged.

## Worked ledger (MAD)

Start with zero opening cash and no other postings. Each row shows the position **after** the event. The two April events have different quarters for a reason.

| Local event | Cash | Q1 outstanding | Q2 outstanding | Spendable | Taxes spending to date |
| --- | ---: | ---: | ---: | ---: | ---: |
| Jan 15, 2026: receive 1,000 at 5% | 1,000 | 50 | 0 | 950 | 0 |
| Mar 31: receive 2,000 at 10% | 3,000 | 250 | 0 | 2,750 | 0 |
| Apr 1: receive 400 at 20%, due July | 3,400 | 250 | 80 | 3,070 | 0 |
| Apr 10: confirm 250 already paid for Q1 | 3,150 | 0 | 80 | 3,070 | 250 |

March’s Analytics never shows the April payment. Reopening Q1 shows assessed 250, paid 250, outstanding zero; repeating confirmation posts nothing. Paying 100 first instead would leave 150 outstanding for Q1 and 80 for Q2: cash 3,300, spendable still 3,070.

**Two independent corrections**, each starting from the last row:

1. The January inflow was entered in error, but the 250 payment really happened. Reverse January: cash falls to 2,150, Q1 assessed falls to 200, paid stays 250, and Q1 shows 50 paid in excess. Q2 still reserves 80; spendable is 2,070. April still shows 250 Taxes spending. No automatic refund, credit transfer or deletion of payment history.
2. The 250 payment itself never happened. Confirm **Correct mistaken payment** in its details. Cash returns to 3,400 because the booked debit was erroneous, not because 250 came in. Q1 again owes 250, Q2 owes 80, spendable is 3,070 and April Taxes spending returns to zero. Preserve the reversed payment and its correction date. If the money really left the account, do not use this action. See [transaction reversal](transaction-reversal.md).

## Acceptance

- Post all four picker rates, including two 0.19 MAD inflows at 5%: each reserves zero cents, not one cent on the pooled gross. Editing a later rate changes no earlier snapshot. A 100 MAD service at 20% produces one 120 MAD expense and zero quarterly assessment.
- Reproduce every position above, including both independent corrections and the partial-payment alternative. Try cancel, duplicate confirm, zero outstanding, stale selection after another write and kill/relaunch after commit. No extra payment, reserve release, lost history or spending.
- Record Dec 31, 2026 and Jan 1, 2027 inflows near local midnight. After a time-zone change they remain Q4 2026 (pay January 2027) and Q1 2027 (pay April 2027). An unpaid Q4 is still listed in February; a February payment appears in February spending, not December or January.
- With 3,400 cash, 330 reserved and 3,000 tax-inclusive monthly burn, Runway shows 31 rounded days, not 34. A 500 purchase previews 2,570 spendable and 26 days; execution reaches that result. At assumed rates 5% and 20%, the estimate changes from 526.32 to 625.00 without writing anything. With 3,000 already earmarked, only 70 is available for more goals, before **and after** the genuine 250 payment.
- Restore airplane-mode data after a cold unlock: quarter list, payment details, Home, Runway, goal limits and date-filtered Analytics agree. An overdrawn spendable balance stays signed; privacy masking, no commitments, missing balance and loading/error states retain their existing behavior.
