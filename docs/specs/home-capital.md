# Home capital

Build pages against one fictional JSON fixture and one TypeScript schema in `src/components/data/`. Add fields when a page consumes them. Use integer cents for money. Introduce a fresh offline database only after validating the UI and its schema.

Home reads thirty daily closing balances in MAD, ordered from 29 days ago through today. Mirage uses relative days so the fixture always covers that window. The latest close is total capital. The displayed change is the latest close minus the earliest. A zero balance is valid and a negative balance retains its sign. An empty history has no total or trend.

Center the amount above one edge-to-edge line with a soft area fill. The upper-left glow uses the secondary color and fades into the canvas. Place the settings button at the top right. Editing the balance replaces today’s close and preserves preceding days. Saving the first balance starts the history today. Canceling discards the draft.

Mirage runs only in development with `EXPO_PUBLIC_MIRAGE=true`. Its populated, empty, loading and error scenarios share the Home data boundary. Balance edits last for the app session. Reset restores the original fixture. With Mirage off, show the empty state and keep editing unavailable until storage exists.

The icon-only Mirage button opens a popover with a Components shortcut to the development catalog. The popover can temporarily switch the app between light and dark for visual review. Switching appearance preserves the selected scenario and balance.
