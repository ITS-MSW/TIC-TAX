# Spending analytics

The [quarterly tax spec](quarterly-inflow-tax.md) reserves the Taxes group for effective payments, dated by payment day and linked to their quarters. Neither assessments nor [reversed expenses](transaction-reversal.md) count as spending.

Open Analytics from the third dock tab or directly at `/analytics`. Both charts use the same inclusive range of local ledger dates. Start with the current calendar month and the preceding two months, ending today. Offer this month, the last two or three calendar months, and a custom start and end chosen on a calendar.

Count recorded outflows once at their posted amount, including tax. Exclude income, undated entries and unposted commitments. Keep calculations in integer cents and use the shared price formatter and currency preference.

Place the Monday-first heatmap directly below total spending on the page gradient. Omit its visible title and card. Use the theme’s violet accent for increasing spend and a neutral fill for zero. Distinguish zero spending from increasingly intense spending days relative to the busiest spending day in the range. Selecting a day reveals its date and exact spend. Ranges of seven days or fewer use a single row. Long ranges scroll horizontally.

Rank spending by recorded transaction name, ignoring case and surrounding whitespace. Use a compact, muted section heading and a shared-baseline column chart on the page canvas. All columns share a linear scale. Label each with the transaction name and percentage of total spending. Place the transaction icon directly below its name inside the same tap target. Selecting a column reveals its exact total and individual dated payments. The spending section is read-only and uses existing theme tokens and offline ledger data.

Manage [goals](analytics-goals.md) below the spending breakdown.
