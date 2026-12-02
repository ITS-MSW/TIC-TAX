# Make goal progress rings compact

Written against commit `6d89d8a` and the local Analytics goals implementation. The goal files are in the working checkout.

## Evidence chain

The user finds the circular charts oversized. Each goal row in `src/components/screens/analytics/GoalsList.tsx:81` contains one `GoalRing`, a Space Mono percentage and a goal name. In `src/components/base/charts/GoalRing.tsx:18` the SVG occupies an 84 × 84 layout box. With the pill’s vertical padding, the graphic alone sets a 100-point minimum row height. The approved goal spec calls for a round-ended violet arc and a visible name.

## Design decision

Use a 48 × 48 logical-point SVG box for the list ring. This is a proposed visual size for this feature. It reduces the graphic footprint by 36 points in each direction and lets the percentage and name determine the row height. The whole pill remains the tap target.

## Reuse and changes

1. In `src/components/base/charts/GoalRing.tsx`, change the outer SVG width and height from 84 to 48. The existing viewBox scales the geometry, stroke, rounded caps and glow together. Continue resolving the accent from the current theme.
2. Verify `src/components/screens/analytics/GoalsList.tsx` at ordinary and enlarged text sizes. Its existing padding, gap, percentage and two-line name should accommodate the smaller graphic. Let a long name grow the row naturally.

## Scope and validation

- Open Home → Analytics and scroll to Goals. Compare adjacent single-line goals and a goal whose name wraps. Check light and dark appearances at 320 and 390 logical pixels wide.
- Check a zero allocation, partial funding and exact completion. The empty track, partial arc and complete circle must agree with the text. Confirm tapping the percentage, ring or name opens the same goal.
- The only chart consumer is the Analytics goal pill. The Runway dial and spending charts fall outside this change.
- Run `bun run typecheck`, `bun run lint` and `git diff --check`. Verify the resulting proportions on the existing iOS client.

## Stop conditions and documentation

If the smaller stroke loses legibility in a theme or the goal name clips at larger text sizes, inspect that rendered state before changing typography or global tokens. Record the accepted ring size in `docs/specs/analytics-goals.md` and link its implementation work in `TICKETS.md` under the project’s spec workflow.
