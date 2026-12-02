# Home capital

In real mode the [local ledger](local-ledger.md) now owns the opening and dated cash adjustments after PIN unlock. Total capital and its chart remain cash; [quarterly tax](quarterly-inflow-tax.md) defines spendable and reserved amounts.

Build pages against one fictional JSON fixture and one TypeScript schema in `src/components/data/`. Add fields when a page consumes them. Use integer cents for money. Introduce a fresh offline database only after validating the UI and its schema.

Home reads thirty daily closing balances in MAD, ordered from 29 days ago through today. Mirage uses relative days so the fixture always covers that window. The latest close is total capital. The displayed change is the latest close minus the earliest. A zero balance is valid and a negative balance retains its sign. An empty history has no total or trend.

Center the amount above one edge-to-edge line with a soft area fill. In light mode, a visible violet glow starts at the upper left, softens to lavender behind the balance, and fades into the white canvas. In dark mode, the glow passes through the deep purple secondary color into black. Place the settings button at the top right. Editing the balance replaces today’s close and preserves preceding days. Saving the first balance starts the history today. Canceling discards the draft.

Mirage runs only in development with `EXPO_PUBLIC_MIRAGE=true`. Its populated, empty, loading and error scenarios share the Home data boundary. Balance edits last for the app session. Reset restores the original fixture. With Mirage off, use the saved onboarding balance as the first close and keep subsequent balance editing unavailable until ledger storage exists.

The icon-only Mirage button opens a popover with a Components shortcut to the development catalog. The popover can temporarily switch the app between light and dark for visual review. Switching appearance preserves the selected scenario and balance.

## Home transactions

Place Inflow, Outflow, Config and More below the chart. Reserve More as a disabled action. Keep the Home page stationary. Under the actions, show up to eight recent transactions in a solid theme-surface card with 8-point side margins. Use a regular-weight caption heading and a top-right See all action that opens the full virtualized history in a sheet. Both views use the same row with icon, name and signed display amount. Inflows use the green inflow token and outflows use the red outflow token.

Inflow and Outflow accept a positive amount. Saving adds one signed entry and changes only today's capital by that amount. Config manages each preset’s name, icon, Inflow or Outflow direction, and optional usual amount. Each entry picker shows only its own direction. New presets default to Outflow. Unspecified amounts stay blank until entered. Browse presets and transaction icons in horizontal carousels with hidden scroll indicators. Using a preset copies its details into an editable entry. Editing or removing a preset preserves recorded transactions.

Bundle merchant marks with the app so the picker and ledger work offline. Render transaction marks directly, without an app-added tile or image clipping. OpenAI uses the monochrome Phosphor logo so the mark follows the theme. The Claude symbol comes from LobeHub Icons. Google uses its official color G, OpenBot uses its desktop application icon, and GrokBot uses the Phosphor X logo. Client payments share one incoming arrow. Other outflow icons use Phosphor’s fill weight, including a shirt for Cloths and cutlery for Food, a phone for Phone bill and a graduation cap for School fee. These five presets are seeded as outflows with blank amounts. Mirage reset restores the fixture's transactions and presets together with its capital history.
