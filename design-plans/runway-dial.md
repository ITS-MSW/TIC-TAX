# A larger Stillia in the Runway dial

Written against 1f7a5da.

## Design language

- The Runway tab renders `RunwayScreen → SurvivalClock → RunwayDial → FrontPortrait`.
- The Runway and Stillia specs in `docs/specs/` govern the open circular dial, centered portrait, transparent artwork, existing expressions and day thresholds. `src/global.css` owns theme colors.
- Explicit exceptions: None documented.

## Findings

| #   | Problem                                | Evidence                                                                                                                                                   | Proposed change                                                          | Scope                     | Confidence |
| --- | -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ------------------------- | ---------- |
| 1   | The dial and face read too small.      | The user identified both in the current design. The dial is capped at 282 points and fits an upright portrait into 46% of its width and 65% of its height. | Increase the responsive dial and the portrait’s share of its interior.   | Runway header             | High       |
| 2   | The abrupt lower edge reads as a crop. | The user identified the edge. The full rectangular SVG meets the page at its bottom boundary.                                                              | Feather the lower artwork to transparency over the actual page gradient. | Runway portrait placement | High       |
| 3   | The strongest coverage ends in green.  | The horizontal spectrum in `RunwayDial` ends in the inflow token. The user selected red for danger, green for middle and purple for best.                  | Key the ring and marker to the existing mood classification.             | Runway dial               | High       |

## Improve first

Increase the space occupied by the face so its expression carries the header at phone size.

## Implementation and validation

1. In `src/components/base/charts/RunwayDial.tsx`, enlarge the arc and portrait on a phone while retaining a responsive maximum and legible day count in the opening. Keep the marker on its existing scale.
2. In `src/assets/stillia/FrontPortrait.tsx`, support a Runway-only fade using an SVG opacity mask on the artwork. Keep the eyes and facial expression opaque, let the existing background show through the shoulders, and retain the complete standalone portrait in the dev gallery.
3. Reuse `runwayMood` from `src/lib/runway.ts` for the visual state. Crying and Mad use `--color-outflow`, Indifferent uses `--color-inflow`, Happy and unlimited use `--color-primary`. Keep the selected status unmistakable in both themes.
4. Update `docs/specs/runway.md` with the approved size, color and fade direction. Use the current chart, portrait and typography owners. Keep privacy, loading and forecast calculations intact.
5. Verify the normal Runway entry point at narrow and standard widths, all four moods in light and dark, and unlimited, hidden and missing coverage. Check the fade on the native simulator and retain a review screenshot outside the repo. Run `bun run lint`, `bun run typecheck` and `git diff --check`.

The change is confined to this dial. Reassess if it requires changing protected tokens or redrawing Stillia.
