# Mobile controls, settings and navigation

Approved.

## Sheets and horizontal gestures

`TransactionForm` uses the shared `Carousel` for outflow and preset icons. It renders a horizontal React Native FlatList inside the Gorhom sheet’s vertical scroll view. Reproduce the failed sideways swipe on Android, then use the installed gesture-handler horizontal list at the carousel boundary. Keep the sheet’s vertical content scroll, handle drag and individual icon presses working. Check both other consumers, `PresetCarousel` and Analytics’ `SpendingBreakdown`.

Use the existing `--color-canvas` for an opaque sheet panel, black in dark mode and white in light mode. The purple tint currently comes from the translucent `bg-surface` inside `Frost`. Set the panel color in `Sheet`, remove its unused blur target if it has no remaining consumer, and keep the separate dim backdrop, rounded top corners and overlay ordering. This uses the current palette in `src/global.css`.

## Subscriptions and purchase preview

In `RunwayScreen`, reserve the trailing edge of each subscription row for its amount. Group a small pencil with the subscription name, give it a separate accessible touch target, and keep the due date beneath the name. Tapping the row still previews the forecast without that subscription. Editing opens its existing billing form. Mark the largest commitment with a small crown on its service icon and include “Largest commitment” in the row’s accessible description. Keep preview exclusion distinguishable from that marker. Use the existing tax-inclusive comparison and tie handling.

In `PurchaseImpact`, replace the two competing tiles with one summary containing two full-width rows. Put each label above its amount and use one quiet divider between the rows. Keep the assumed tax rate with “Invoice needed.” Retain `PriceTag`, the current calculations, privacy masking and unavailable states. Long amounts and enlarged text must fit without colliding or shrinking the type. Keep the total and purchase action reachable in the existing footer.

## Settings

Keep the Home gear as the entry point. In `CapitalSettings`, group Appearance, Biometric unlock and Capital balance in the existing scrollable sheet. Use the existing segmented choice for **System / Light / Dark**, defaulting to System. Apply a selection immediately and remember it across launches with a dedicated local preference. One appearance owner at the app root applies it through Uniwind and keeps system-bar icons readable. The Mirage theme control must respect the saved preference when its preview ends.

Use a labeled native switch for biometric unlock on supported devices. `BiometricSetting` continues to own authentication, cancellation, pending state and errors. Show its new value after the operation succeeds. Balance editing retains its explicit save action and existing validation. Changing appearance or biometrics must preserve an unsaved balance field and the current route.

## Floating tab dock

Style the existing Expo Router tabs in `src/app/(tabs)/_layout.tsx` as a compact, centered pill above the device’s bottom safe area. Keep Home, Runway and Analytics in their existing order with visible labels, a clear selected state and at least 44-point touch targets. Cap the dock’s width on larger screens. Reserve space for it so the final transaction, subscription or goal can scroll fully into view. Sheets must appear above the dock and own input while open.

## Acceptance

- On Android, swipe from the first transaction icon to the last, select it, scroll the form vertically and dismiss from the handle. Repeat with presets and check the Analytics carousel outside a sheet.
- Check subscription preview, edit and removal with a long name, a due date and a largest commitment. Check the purchase summary with a negative remaining balance, a large amount, hidden balances and enlarged text.
- Switch between all three appearance choices, relaunch, and change the device theme while following System. Check sheet, dock and system-bar contrast. Exercise biometric cancellation and confirm the balance draft survives a theme change.
- Check all three tabs on a narrow phone and a wide viewport, including bottom-row reachability, keyboard use, accessibility labels and opening a sheet over the dock. Run existing lint, typecheck and tests. Record which interactions were verified on a device.

## Verification

- On the Android emulator the baseline icon row stayed at General after a horizontal swipe. The same swipe now scrolls the row while Outflow stays open. Further swipes reached Food and tapping it set its checked state. The presets list and Analytics breakdown scrolled horizontally, Analytics could still scroll vertically, and dragging the Outflow handle down dismissed it.
- Tested Home, Runway and Analytics at 320 and 780 CSS pixels. At 320 × 700 their final transaction, subscription and goal scrolled above the dock. Each tab offered a 44-pixel touch target. The Outflow preset list reached Cloths and populated the form, and the final Analytics chart entry opened its payments.
- Created a long-named subscription with a due day. Pressing its price opened the forecast comparison. The pencil opened billing, and the removal action reached confirmation without changing the ledger.
- At 320 pixels wide, a 987,654,321 MAD preview produced a negative remaining balance and a nine-digit invoice estimate. Both rows fit at regular and enlarged browser text sizes. Masking the balance hid the remaining amount.
- Switched appearance with a partially edited balance. The draft survived, the selected theme survived reload, and System followed both light and dark OS changes. Escape dismissed the sheet and returned keyboard focus to its trigger.
- On an iOS simulator with a 420 MAD ledger, Settings omitted Security without enrolled biometrics and showed the native switch after Face ID enrollment. The original and updated screens were captured on the same ledger. In a client with the native Face ID module, the switch opened the system prompt. Interrupting it left the switch off and displayed the retry message. A successful biometric match was not verified in this run.
- TypeScript, ESLint and all 21 existing tests passed.
