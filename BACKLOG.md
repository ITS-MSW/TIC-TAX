# TIC-TAX rebuild backlog

TIC-TAX is an offline ledger for freelancers. It shows spendable cash, forecasts how long it will last, and previews how a purchase would affect that forecast.

The working reference is commit `9d2b7f8`. The checkboxes track the **rebuild**. The product features below already exist at that commit. Baseline paths refer to that version, so they remain usable after cleanup with `git show '9d2b7f8:path/to/file'`.

## 1. Shell and design system

- [x] **Keep the three-tab shell.** Home opens at `/`, Runway at `/runway`, and Regrets at `/sandbox`. Preserve direct links, safe-area handling, and the selected tab’s filled Phosphor icon. Keep Expo Router’s JavaScript tabs and the current app identifiers.
- [x] **Remove the old feature screens and UI dependencies.** Leave three navigable routes. Remove HeroUI, its providers and styling, and packages whose last consumer was removed. Keep the existing SQLite file on installed devices through this phase.
- [x] **Create a development-only component page.** Build tokens for color, type, spacing and radius there. Start with typography, icon, button, card, labeled input and select. Exercise enabled, pressed, selected, disabled, focused and loading states where they apply. Use project-owned components and Phosphor icons. Keep this page outside the product tabs and production navigation.
- [x] **Compose the controls the features actually need.** Transaction entry needs a sheet, decimal input and a segmented choice. Activity and subscriptions need list rows, empty states and confirmation dialogs. Review these on the dev page before rebuilding screens from the new designs.

## 2. Local data and money

- [ ] **Reopen the existing ledger offline.** Preserve the iOS bundle ID `com.purple-orca.TIC-TAX`, Android package `com.purpleorca.TICTAX`, and database `SQLite/tic-tax-ledger.db` under the app’s Documents directory on iOS or files directory on Android. On launch, load transactions and active subscriptions from that single database. All ledger actions work without an account, network or sync service.
- [ ] **Preserve existing rows and migration behavior.** Schema version 2 stores transactions with ID, type, amount, status, category, note, tax rate and timestamps. Subscriptions have ID, name, monthly cost, active flag and timestamps. A version 0 ledger may lack category and note. Preserve its rows with nulls for missing fields. Version 1 gains subscriptions. Migrations are transactional, and a newer unsupported version must be left intact.
- [ ] **Use consistent money units.** Persist amounts and monthly costs as integer cents. Accept positive MAD amounts with a point or comma and up to two fractional digits. Display MAD to two places. Store tax rates in basis points. New entries use 100 basis points (1%). For each settled income row, truncate its tax to whole cents before summing.

Baseline code lives in `src/lib/ledger/`, `src/store/useLedgerStore.ts`, `src/store/useSubscriptionStore.ts`, `src/components/hooks/useFinance.ts`.

## 3. Home

- [ ] **Record income and expenses.** New Transaction opens a keyboard-aware sheet. Expense initially selects Junk. The other stored categories are Taxi, Food, SaaS and Equipement (existing spelling). Income uses the Income category and offers Cash Received or Invoice Sent. Accept an optional trimmed note. A successful save clears amount, note and pending mode and closes the sheet. A failed insert rolls back the optimistic row and leaves the form available.
- [ ] **Show spendable cash, reserved tax and unpaid invoices.** Safe to Spend adds settled income after its tax reserve and subtracts expense and subscription ledger entries. Pending income appears only under Awaiting Payment, which is hidden at zero. Tax Hostage shows reserved tax less recorded tax payments, floored at zero. Paying reserved tax leaves spendable cash unchanged. Cancelled rows are excluded throughout.
- [ ] **Show recent activity.** Show the latest ten non-cancelled rows by creation time, with signed amounts, a category icon and a fallback for unknown categories. Use the note as the title when present and show the category below it. Distinguish pending income from received income and spending. Show the empty list only after hydration.
- [ ] **Settle an invoice.** Long-press a pending income row and confirm to change that same row to cleared. For a new 1,000 MAD invoice at 1%, Awaiting Payment falls by 1,000 MAD, Safe to Spend rises by 990 MAD and Tax Hostage rises by 10 MAD. Dismissing the dialog leaves balances alone.
- [ ] **Cancel a transaction.** Long-press another activity row and confirm deletion. Keep the row in SQLite with status `CANCELLED` and remove its effect from activity and totals. Pending invoices use the settlement action above.
- [ ] **Record a tax payment.** Long-press Tax Hostage and confirm to write a cleared `TAX_PAYMENT` row. Keep the original income rows. See the repeat-payment discrepancy below before implementing the amount.

Baseline code lives in `src/app/(tabs)/index.tsx`, `src/components/finance/TransactionSheet.tsx`, `src/components/screens/home/`.

## 4. Runway

- [ ] **Track recurring commitments.** Add a service name and positive monthly cost. Show active subscriptions with their count and monthly amounts, oldest first, with ID as the ordering tie-breaker. Show the empty state after hydration. Adding a subscription changes the forecast without creating an expense or scheduling a debit.
- [ ] **Remove a subscription.** Long-press the service and confirm to delete its subscription row. Recalculate the count, monthly burn and runway. Cancelling leaves the subscription and forecast intact.
- [ ] **Show the Survival Clock.** Monthly Burn sums active subscription costs. Safe Capital comes from Home’s spendable balance. Divide capital by monthly burn, show infinity when burn is zero, and mark runway critical below two months. Fractional months use 30-day months with rounded days. For 150 MAD of capital and 100 MAD/month of burn, show 1 month and 15 days in the critical state.

Baseline code lives in `src/app/(tabs)/runway.tsx`, `src/components/finance/SubscriptionSheet.tsx`, `src/components/screens/runway/`, `src/components/lib/format-runway.ts`.

## 5. Regrets

- [ ] **Draft a purchase list.** Add a trimmed item name and positive cost, clear the two fields after adding, display the item count, and allow long-press removal. Drafts live in screen memory and survive tab switches while mounted. Drafting and removing items leave the ledger untouched.
- [ ] **Preview opportunity cost.** Show each cost, cart total, remaining capital, whole days of runway lost, and gross invoice income needed to cover the cart after the 1% reserve. The baseline uses a 30-day month and divides cart cost by 0.99 for gross income. Resolve the units and burn basis below before accepting preview values.
- [ ] **Execute a purchase list.** Disable Execute Trade for an empty cart or while saving. Save each item as its own cleared expense with category `Sandbox`, item name as the note and amount in cents. Remove each item only after it saves. On partial failure, keep the failed and unattempted items for retry. After full success, return to Runway. The expenses appear in Home activity.

Baseline code lives in `src/app/(tabs)/sandbox.tsx`, `src/components/screens/sandbox/OpportunityCost.tsx`, `src/components/screens/sandbox/SandboxInput.tsx`.

## Finance discrepancies to review before rebuilding those features

| Feature | What the baseline does | Rebuild question or correction |
| --- | --- | --- |
| Pay taxes | Home deducts previous payments from the displayed reserve. The confirmation handler sums all cleared income tax again. After paying 10 MAD, confirming again can record another 10 MAD against a displayed balance of zero. | Use the outstanding reserve as the payment amount and write nothing at zero? |
| Regrets amounts | The cart stores cents but its preview treats them as MAD. A 10 MAD draft becomes 1,000 in the subtraction and displayed cost. Executing the purchase already writes the correct 1,000 cents. | Keep arithmetic in cents throughout the preview, then convert for display. Preserve the saved expense amount. |
| Days lost | Regrets divides by cumulative expense and subscription **ledger entries**. Runway divides by **active monthly subscription costs**. Regrets reports zero days when its denominator is zero. | Should Regrets use the same monthly burn as Runway? Decide how to display a zero-burn forecast. |
| Negative balances | Home formats Safe to Spend with an absolute value. A balance of −50 MAD appears as 50 MAD. Regrets also clamps the displayed remaining capital to zero. | Decide how Home and Regrets should show a shortfall in the new designs. |
