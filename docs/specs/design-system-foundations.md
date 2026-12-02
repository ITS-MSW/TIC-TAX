# TIC-TAX design system foundations

**Status** Approved.

## Problem Statement

Changing a design decision should take one edit. Today, cards and controls use independent radii of 16 and 10, sibling gaps range from `gap-1` to `gap-4`, and the sheet chooses its own black backdrop. The component catalog also repeats the card border, surface and corner styling on its navigation rows. These choices can drift when the palette or a shared component changes.

## Solution

Give every design token one owner in `src/global.css`. Organize shared components by purpose. The app shell and component playground consume the same foundations. Future product screens follow the same rules.

## User Stories

1. As a maintainer, I want to change a token or shared control once so I can update every consumer consistently.
2. As an app user, I want readable text and recognizable controls across screens so I can distinguish actions, selections and labels.
3. As a designer, I want to review nested controls and the spaces between them in the playground so I can judge a change before it reaches product screens.

## Implementation Decisions

### Rule 1 — Clean code and shared ownership

When consumers repeat a UI pattern, extend its existing owner or extract a shared component in the folder that owns its purpose. Basic controls such as sheets belong in `src/components/ui/`. Charts belong in `src/components/base/charts/`. Add folders as components are introduced. Apply the same single-owner rule to duplicated non-UI logic in its owning module. Screens own their content, state and composition. Keep Home and its screen-specific components in `src/components/screens/home/`; its Expo Router entry re-exports the screen. Use the existing `@/` alias for cross-folder imports. For example, the catalog can make a card navigable while sharing the surface and shape with `Card`. Both consumers should pick up the next card restyle from one edit.

### Interface copy

Keep visible copy to the minimum needed to identify a value, make a choice or recover from an error. Omit explanatory subtitles for familiar controls. Give icon-only controls accessible names.

### Stylesheet ownership

Consume the existing tokens. Editing `src/global.css` requires the user’s explicit request or approval for that specific change. This includes temporary edits during verification.

### Palette and text

| Token | Value | Role |
| --- | --- | --- |
| `--color-primary` | `#8338EC` | Bright violet, the upper background in the reference |
| `--color-secondary` | `#10002B` | Deep purple, the lower background in the reference |
| `--color-canvas` | Dark `#000000`, light `#FFFFFF` | App background shared by the navigation stack, tab screens and component playground |
| `--color-text` | Dark `#FFFFFF`, light `#000000` | Default text and icons |
| `--color-foreground` | Dark `#000000`, light `#FFFFFF` | Inverse text via `text-foreground` |

All app UI colors must resolve to `src/global.css`. This includes fills, text, borders, overlays, focus and selection treatments, icons, spinners and navigation tints. A literal color in a component or a built-in palette utility such as `bg-black/60` breaks the rule. Define the backdrop treatment once in the stylesheet.

Keep both appearance mappings for the existing `--color-canvas` token in `src/global.css`. Screens use `bg-canvas` in both modes. Use `text-text` for default copy and `text-foreground` when the surface needs the opposite color. The shared `Typography` component owns text sizes and title styles. Use bundled Space Mono Regular for prominent balances, the Runway day count and page titles. Preserve the existing type sizes. Dates, transaction rows, chart labels, sheet headings and controls use the system sans.

Tailwind utilities consume the tokens in JSX. Native APIs that need a resolved color use Uniwind’s existing `useCSSVariable` pattern. The shared Phosphor icon supports exactly two weights. Duotone is the default and fill marks the active tab.

### Outer and inner radius

Use two corner tokens. The outer radius is 16 logical pixels, approximately Tailwind’s `2xl`. The inner radius is half the outer radius, currently 8. Cards and sheet panels use the outer token. Buttons, fields and select triggers use the inner token. Runway trials pill-shaped buttons, fields and compact selectors. A sheet with rounded top corners applies the outer token to those corners only.

Every text input requires a visible label and a meaningful placeholder showing the expected value or format.

Sheet panels use a frosted background. The Home transaction preview uses the solid theme surface. Tint the matte backdrop blur with the theme surface so labels and signed amounts stay readable in both appearances. Omit white highlights, reflective edges and outlines. The Android sheet blur target is the underlying app. Keep the effect behind the content.

### Compact controls

Use borderless surfaces and a 36-point minimum visual height for buttons, inputs and select triggers. Keep focus and selection visible with a change of fill, and keep a checkmark beside the selected option. Buttons size to their content by default. Passing `fullWidth` fills the available width at the same height. An `isIconOnly` button requires a Phosphor glyph and an accessible name. It shows the spinner in place of the glyph while loading.

Select options open in a popover anchored to the trigger. Opening it preserves the surrounding layout. Choosing an option updates the value and closes the popover. Dismissing it preserves the current value.

The popover fades and moves from the trigger edge, and the caret rotates to reflect its state. Sheets slide from the bottom as the backdrop fades. Dragging the header moves the sheet with the finger. A short pull settles back, while a longer pull or downward flick dismisses it. Keep the body scrollable and provide a labeled close button. Respect the system’s reduced-motion preference for transitions.

### One gap

Use one `--spacing-gap` token for every intentional gap between siblings, horizontally and vertically. This includes label-to-field, icon-to-label, card contents, section stacks and the tab icon-to-label separation. Apply the same token when a native API expresses that gap as a margin. The starting value is 8 logical pixels. Padding inside a control, page insets, safe areas and touch-target dimensions have different purposes and keep their own sizing.

## Testing Decisions

- **Check ownership in source.** Trace production tabs and the development catalog to their shared components and CSS tokens. Check color props and utility classes as well as inline styles. The sheet backdrop must have a CSS owner, and a card style change must cover the catalog navigation row as well as the card specimens.
- **Check the app background in both appearances.** Open Home and the Components page in the simulator. Switch the system appearance between dark and light. Verify that the canvas changes from pure black to pure white and that the page title remains readable in both.
- **Exercise the existing iOS simulator flow.** Open Home → Components. Use Buttons & cards to check foregrounds, the spinner and disabled state. In Inputs & selects, focus the input and select an option. In Lists & dialogs, open Add entry to inspect the backdrop, sheet corners and nested controls. Switch product tabs to check active and inactive label and icon tints.
- **Verify the one-edit rule.** Trace colors, radii and sibling gaps from their consumers to the shared tokens. Inspect the inner-radius formula and verify foregrounds in both system appearances. Run the existing lint and typecheck commands for implementation changes.

## Out of Scope

Product screen designs, a theme switcher, a full light-mode palette and changes to native launch assets are separate work.

## Further Notes

The palette follows the two **backgrounds** in the supplied image. Each printed hex label describes the contrasting foreground swatch. The brand values, background values for both appearances, two text roles, radius relationship and single-gap rule are specified. Record future changes to these approved rules here before applying them to consumers.
