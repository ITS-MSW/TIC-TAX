# Runway

Runway answers whether Home’s current capital will cover a chosen horizon. Use 7, 14 or 30 days, initially 30. Spread active monthly subscriptions evenly across 30 days and assume no new income. Show rounded days covered and the daily burn. Use unrounded burn for the forecast and round money to cents only for display. An unknown balance prompts entry on Home. With no commitments, a nonnegative balance has unlimited coverage. Existing debt counts toward the funding gap.

Plot cash from today through the selected day. Stop the line when funds run out and hatch the uncovered time. Show the amount needed to cover the horizon or the projected balance on that day. This replaces the fixed two-month alert. Keep Home’s gradient, theme tokens and currency formatting. Mask all balance-derived information when Home’s balance is hidden.

Below the outcome, show the largest commitment and its share of monthly burn. Tapping it or any subscription previews the horizon without that one cost. Update days, daily burn, uncovered time and outcome together. Keep the original line visible alongside the violet comparison. A second tap restores the baseline. Previewing never edits the ledger or commitments.

Keep the full-width Add subscription button and list subscriptions oldest first, breaking timestamp ties by ID. Add a trimmed service name and positive monthly MAD amount in a sheet. Long-press or use the remove control and confirm before removal. Use the shared Mirage scenarios, fixture, schema and reset. Loading and error states must not display a forecast.

Place a compact 7d, 14d, 30d picker on the same row as “Can I cover”. The existing planning horizons and default remain the same.

A subscription may have a monthly billing day from 1 to 31. Set it when adding a service or via the calendar on an existing service. Leaving it blank disables automatic entries. Scheduling starts today or on the next occurrence. Short months use their last calendar day. Post one outflow per service per billing month, with the service name, amount, icon and actual due date. The transaction and capital deduction take effect together. Editing a schedule never charges an already posted month twice. Removing a service or clearing its day stops future entries and preserves recorded payments.

Use local calendar dates. Reconcile at startup, local midnight and on return to the app, including missed due dates within the Mirage session. The horizon forecast continues to estimate average daily burn. Schedules and recorded outflows share the session-only ledger lifecycle.
