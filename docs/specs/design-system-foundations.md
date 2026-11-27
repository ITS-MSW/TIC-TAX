# TIC-TAX design system foundations

**Status** Approved.

## Problem Statement

Changing a design decision should take one edit. Today, cards and controls use independent radii of 16 and 10, sibling gaps range from `gap-1` to `gap-4`, and the sheet chooses its own black backdrop. The component catalog also repeats the card border, surface and corner styling on its navigation rows. These choices can drift when the palette or a shared component changes.

## Solution

Give every design value one owner in `src/global.css` and every reusable UI pattern one owner in `src/components/ui/`. The app shell and component playground consume the same foundations. Future product screens follow the same rules.

## User Stories

1. As a maintainer, I want to change a token or shared control once so I can update every consumer consistently.
2. As an app user, I want readable text and recognizable controls across screens so I can distinguish actions, selections and labels.
3. As a designer, I want to review nested controls and the spaces between them in the playground so I can judge a change before it reaches product screens.

## Implementation Decisions

### Rule 1 — Clean code and shared ownership

When two consumers implement the same UI pattern, extract the common part into a shared component in `ui/` or extend its existing owner. Apply the same single-owner rule to duplicated non-UI logic in its owning module. Screens own their content, state and composition. For example, the catalog can make a card navigable while sharing the surface and shape with `Card`. Both consumers should pick up the next card restyle from one edit.

### Palette and text

| Token | Value | Role |
| --- | --- | --- |
| `--color-primary` | `#8338EC` | Bright violet, the upper background in the reference |
| `--color-secondary` | `#10002B` | Deep purple, the lower background in the reference |
| `--color-canvas` | Dark `#000000`, light `#FFFFFF` | App background shared by the navigation stack, tab screens and component playground |
| `--color-text-white` | `#FFFFFF` | White text on dark surfaces |
| `--color-text-dark` | Alias of `--color-secondary` | Dark text on light surfaces |

All app UI colors must resolve to `src/global.css`. This includes fills, text, borders, overlays, focus and selection treatments, icons, spinners and navigation tints. A literal color in a component or a built-in palette utility such as `bg-black/60` breaks the rule. Define the backdrop treatment once in the stylesheet. Use semantic foreground roles for text on a surface or action. Map those roles to the two text tokens in CSS so a future theme can change the mapping without editing screens.

Keep both appearance mappings for the existing `--color-canvas` token in `src/global.css`. Screens use `bg-canvas` in both modes. Default text on the canvas uses the white text token in dark mode and the dark text token in light mode.

Tailwind utilities consume the tokens in JSX. Native APIs that need a resolved color use Uniwind’s existing `useCSSVariable` pattern. The tab bar can pass its resolved tint to a Phosphor icon.

### Outer and inner radius

Use two corner tokens. The outer radius is 16 logical pixels, approximately Tailwind’s `2xl`. The inner radius is **twice the outer radius**, initially 32. Derive it from the outer token so changing 16 to 12 would automatically change 32 to 24. Cards and sheet panels use the outer token. Buttons, fields and select triggers use the inner token. A sheet with rounded top corners applies the outer token to those corners only.

### One gap

Use one `--spacing-gap` token for every intentional gap between siblings, horizontally and vertically. This includes label-to-field, icon-to-label, card contents, section stacks and the tab icon-to-label separation. Apply the same token when a native API expresses that gap as a margin. The starting value is 8 logical pixels. Padding inside a control, page insets, safe areas and touch-target dimensions have different purposes and keep their own sizing.

## Testing Decisions

- **Check ownership in source.** Trace production tabs and the development catalog to their shared components and CSS tokens. Check color props and utility classes as well as inline styles. The sheet backdrop must have a CSS owner, and a card style change must cover the catalog navigation row as well as the card specimens.
- **Check the app background in both appearances.** Open Home and the Components page in the simulator. Switch the system appearance between dark and light. Verify that the canvas changes from pure black to pure white and that the page title remains readable in both.
- **Exercise the existing iOS simulator flow.** Open Home → Components. Use Buttons & cards to check foregrounds, the spinner and disabled state. In Inputs & selects, focus the input and select an option. In Lists & dialogs, open Add entry to inspect the backdrop, sheet corners and nested controls. Switch product tabs to check active and inactive label and icon tints.
- **Verify the one-edit rule.** Temporarily change one palette value, the outer radius and the gap in the stylesheet, one at a time. Check that their consumers update, that the inner radius stays at twice the outer radius, and that sibling gaps change without resizing page padding. Temporarily swap a semantic text mapping to verify that text and corresponding icons still follow it. Restore the approved values and run the existing lint and typecheck commands.

## Out of Scope

Product screen designs, a theme switcher, a full light-mode palette and changes to native launch assets are separate work.

## Further Notes

The palette follows the two **backgrounds** in the supplied image. Each printed hex label describes the contrasting foreground swatch. The brand values, background values for both appearances, two text roles, radius relationship and single-gap rule are specified. Record future changes to these approved rules here before applying them to consumers.
