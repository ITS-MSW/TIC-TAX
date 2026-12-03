# Keyboard access and PIN unlock latency

Approved.

## Keyboard access

When the iOS or Android system keyboard opens, the focused field and the form action must remain reachable. Moving between fields must reveal the new field. In the purchase sheet the existing pinned footer must remain usable while editing a line item. Dismissing the keyboard restores the sheet or page to its original layout.

Use the Expo SDK-compatible `react-native-keyboard-controller` from the vault. The root layout provides keyboard events. The shared sheet owns adjustment within its native modal, including its scrollable body and fixed footer. The opening-balance form and the development catalog own scrolling on their respective pages. Give each surface one keyboard adjustment and preserve the existing PIN keypad, tap handling, sheet gestures, and web layout.

Verify the opening balance, Home capital, inflow and outflow, tax payment, subscription creation and editing, goal creation and funding, purchase items and catalog inputs. Check the lowest field, switching focus, submit with the keyboard open, dismissal and reopening.

## Returning-user unlock

Measure verification after the sixth digit separately from secure storage, opening the ledger and displaying Home. Move expensive bcrypt verification off the native app's JavaScript thread while accepting existing cost-10 verifiers. Keep the same PIN, verifier strength, device-protected storage, persisted retry limits, interrupted enrollment and web unlock behavior. Use the ledger snapshot already read on opening for the initial subscription reconciliation. Continue refreshing the snapshot on subsequent clock and foreground checks.

Compare verification latency on the same runtime before and after the change. Exercise successful unlock, incorrect entry, persisted lockout, relocking and the storage-error path. Protected routes open only after verification and successful ledger initialization. Biometric access is a separate product decision.

## Verification

Local development clients on iOS 26.4 and Android API 37 accepted existing bcrypt hashes and rejected an incorrect PIN. With synthetic six-digit PINs and cost 10, median comparison time fell from 2,307 ms to 171 ms on the iOS simulator (five samples) and from 1,996 ms to 79 ms on the Android emulator (three paired samples). In one Android comparison on the same two-posting ledger, the sixth-digit handler to the first Home layout callback took 3,051 ms with the previous path and 536 ms with the new path. These are development-runtime measurements.

Native UI checks covered opening balance, capital settings, inflow, outflow, tax payment, subscription creation and editing, goal creation and funding, purchase items and the component catalog. On a shortened Android screen the billing-day field stayed visible and the submit button could be scrolled above the keyboard. On iOS the purchase footer stayed above the keyboard while switching between item name and price. The web preview completed enrollment, balance entry, relocking on reload and returning unlock.
