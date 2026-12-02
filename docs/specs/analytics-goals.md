# Analytics goals

The [quarterly tax spec](quarterly-inflow-tax.md) supersedes cash as the allocation limit: use signed spendable less current allocations. [Local writes](local-ledger.md) recheck each change before committing it.

Approved.

Add Goals below the spending breakdown in Analytics. The spending date range applies only to the charts. Goals always show their current funding. Place Add goal beside the section heading and show the amount available to allocate alongside the list. The empty state uses the same add action.

Create any number of goals. Each has a name, a positive target in MAD, an optional local calendar date and an allocated amount starting at zero. Tap a goal to see the exact allocated and target amounts and its date, adjust its funding, or edit its details. Allow the date to be added, changed or cleared. A goal stays visible at its deadline and at full funding. To lower a target below its allocation, release the excess first.

Use one wide, pill-shaped row per goal, following the supplied reference. On the left, draw a circular track with a bright, round-ended progress arc and a subtle glow. Center the funded percentage inside the ring. To its right, show the goal name above the exact allocated amount out of the target, formatted in the selected currency. Mask these amounts on the card and in its accessibility label when the balance is hidden. Use the existing theme tokens for a violet accent and light and dark surfaces. Show an empty track at zero and a full ring at the exact target. Reserve the 100% label for a fully funded goal. Expose the name and progress together to screen readers.

Treat allocations as earmarks within total capital. For example, setting aside 2,000 MAD from 10,000 MAD leaves 8,000 MAD available to allocate. Adding or releasing funds changes only that goal's allocation. Spending charts count posted outflows, Home shows total capital and Runway forecasts from total capital. Applying earmarks to Runway would be a separate product decision.

Keep money in integer cents. At save time, check each increase against both the goal's unfunded amount and the latest capital less all existing allocations. Releases are limited to the amount held by that goal. If a posted expense or balance correction takes capital below total allocations, preserve each allocation, show the shortfall, and allow releases while further funding is unavailable.

Follow the project's Mirage-first ledger flow. Validate the UI and data contract with populated, empty, loading and error scenarios, then include goals with the ledger when durable offline storage is introduced. Verify creating multiple goals, changing and clearing a deadline, allocating and releasing funds across goals, a later balance shortfall, exact completion, and independence from the spending range.
