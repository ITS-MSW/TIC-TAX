# Keep the goal editor still while choosing a deadline

Written against commit `6d89d8a` and the local Analytics goals implementation. The goal files are in the working checkout.

## Evidence chain

The user reports a jump when opening the deadline calendar. In Add goal and Edit goal, `GoalForm.tsx:58` dismisses the keyboard and toggles a calendar inserted before the submit action at line 78. The bottom-aligned `Sheet.tsx:112` measures the resulting content height. Browsing can change that height again because `CalendarMonth.tsx:62` generates four, five or six rows. This establishes a layout change. Frame timing was not measured.

## Design decision

Open the deadline calendar in a popover anchored to the deadline field. Keep the goal editor mounted and give the calendar room for six weeks so the month arrows stay put. The selected date returns directly to the field. This follows the existing anchored-selection convention in `docs/specs/design-system-foundations.md`.

## Reuse and changes

1. In `src/components/screens/analytics/GoalForm.tsx`, use a measured, non-collapsible field-width view as the anchor. Follow `src/components/ui/Select.tsx` for opening and dismissing `src/components/ui/Popover.tsx`. Size the overlay to the field width so the seven day columns have room. Use the existing keyboard-dismiss and popover repositioning behavior.
2. Present the existing `CalendarMonth` in that popover. Reserve six times the existing day-row minimum height for the goal calendar grid. If needed, pass a goal-specific style to the grid owner. Account for the existing month controls, weekday headings, insets and gaps in the popover height estimate. Let the popover scroll within its available bounds on a short screen.
3. Keep the draft name, target, deadline and errors in the mounted `GoalForm`. Opening starts on the selected month or the current local month. Selecting a day updates the draft and closes the popover. Outside dismissal keeps the previous date. Clear deadline and the existing save action retain their meanings.

## Scope and validation

- Check both Add goal and Edit goal. With the keyboard closed, compare the sheet top and submit-button position before opening, while browsing, and after dismissal. With the keyboard open, verify the calendar anchors correctly once the keyboard settles.
- At phone width, navigate from February 2027 through March and May. These months exercise four, five and six Monday-first rows. The navigation arrows should stay in the same position. Verify selecting, cancelling, clearing a date, and saving a future deadline with the name and target intact.
- Check both themes and a short viewport. Confirm tapping outside closes only the calendar, the overlay scroll stays contained and the last week is reachable. Verify the existing spending-range picker still enforces its maximum day.
- Run `bun run typecheck`, `bun run lint` and `git diff --check`. Perform the folder's normal iOS behavior check with the existing client.

## Stop conditions and documentation

If the native popover cannot anchor or dismiss inside the goal sheet, resolve that interaction before accepting the change. A change to shared sheet motion would widen the scope. Record the accepted deadline interaction in `docs/specs/analytics-goals.md` and link its implementation work in `TICKETS.md` under the project’s spec workflow.
