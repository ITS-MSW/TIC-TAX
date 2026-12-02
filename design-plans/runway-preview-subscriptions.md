# A compact Runway comparison and subscriptions list

Written against `afad955`.

## Design language

- Audited surface: the forecast and subscriptions on Runway.
- Design sources: `docs/specs/runway.md` and the interface copy and gap rules in `docs/specs/design-system-foundations.md`.
- Documented decisions: use one money formatter, keep one comparable result per scenario, identify the excluded service, give preview an explicit exit, and confirm removals.
- Governing owners and consumers: the Runway route renders `RunwayScreen`, which supplies a subscription to `SurvivalClock`. Its `Outcome` and main forecast use `PriceTag`. The same screen owns the virtualized rows, billing sheet and removal confirmation.
- Explicit exceptions: None documented.

## Findings

| # | Problem | Evidence | Selected change | Scope | Confidence |
|---|---|---|---|---|---|
| 1 | Preview repeats the selected day and gives each scenario two results. | The horizon tabs already identify the day. The user flagged crowding. The Runway spec asks for a single comparable result. | Keep two labeled projected amounts and one accessible close control. | Forecast comparison | High |
| 2 | Each row dedicates space to two management buttons alongside its primary preview action. | Removal already has a long-press entry and a confirmation sheet. The header also repeats the row’s accessibility hint. | Put removal inside the existing billing sheet, retain long press and confirmation, and simplify the list heading. | Subscription management | High |
| 3 | The add button and list use different insets and a 12-point separation. | The add wrapper uses page insets and bottom padding of 12. The list starts at a separate inset; the shared sibling gap is 8. | Align their edges and separate them with one shared gap. | List header and rows | High |

## Improve first

Simplify the forecast comparison. Two comparable amounts and a close button fit inside the existing card and horizon tabs.

## Implementation and validation

1. In `src/components/screens/runway/SurvivalClock.tsx`, enable the existing `PriceTag` number flow for the main projected balance. Keep preview amounts and subscriptions static. Use the shared reduced-motion behavior. Condense comparison into two labeled rows showing the current plan and the plan without the selected service. Keep the sign or shortfall meaning and an accessible end-preview button. Reuse the existing hidden-balance branch.
2. In `src/components/screens/runway/RunwayScreen.tsx`, align list and button to the same inset, use `--spacing-gap` between them, and remove the extra instruction in the list header. Keep the service mark, name, total, due date, largest-commitment signal and clear preview selection. Keep the row as the preview target and the trailing billing action visible. Move the visible remove action to the billing sheet, preserving its separate confirmation and the long-press shortcut.
3. Document the accepted changes in `docs/specs/runway.md`. Keep `FlatList`, `Sheet`, `Button`, `Typography`, and `PriceTag` as their existing owners.
4. Verify normal and reduced motion, horizon changes, preview selection and exit, narrow layouts, and billing, cancel, remove and empty states in both themes. Run `bun run lint`, `bun run typecheck`, and `git diff --check`.

The dial, money calculations, stored data and scheduling behavior stay outside this visual change.
