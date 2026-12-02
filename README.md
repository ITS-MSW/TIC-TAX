# TIC-TAX

TIC-TAX is an offline freelance ledger. Home shows cash, spendable funds and quarterly tax; Runway previews purchases against spendable funds; Analytics shows dated outflows and goal allocations. The [release backlog](BACKLOG.md) links the approved contracts.

## Development

Install dependencies with `bun install`. Run `bun dev` and press `i` to open the installed development client on the iOS simulator. The native client must include `expo-sqlite` and the local LedgerDirectory module; an older client cannot load the real ledger. Use `bun test`, `bun run typecheck` and `bun run lint` to check changes.

Home → Mirage (flask icon) → Components opens the development catalog. Its deep link is `tictax://dev`.

Set `EXPO_PUBLIC_MIRAGE=true` in `.env` to use the local fixture during development. Reload the development client after changing the flag. Mirage opens directly without touching real setup; its control on Home selects a scenario or resets fixture edits. Outside Mirage, set up a PIN and opening balance once, then unlock with the PIN on later launches. See the [onboarding spec](docs/specs/onboarding.md) and [Home and data spec](docs/specs/home-capital.md).

Run `bun test tests/startup.test.js` for the lock and legacy-profile regressions. For the iOS mode-switch test, use a disposable simulator with a completed test profile. Start two dev-client Metro servers on different ports, one with Mirage enabled and one disabled. Run `maestro --device "$QA_UDID" test -e REAL_BUNDLE="$REAL_BUNDLE" -e MIRAGE_BUNDLE="$MIRAGE_BUNDLE" tests/ios/startup-modes.yaml`, passing the dev-client link for each server.

Real iOS and Android postings live in private, non-cache SQLite storage, separate from setup and Mirage. The opening is initialized only after the real gate. A web real-mode preview shows the protected setup balance; it is not a substitute for native ledger storage. See [local storage](docs/specs/local-ledger.md), [reversals](docs/specs/transaction-reversal.md) and [quarterly tax](docs/specs/quarterly-inflow-tax.md).

For the [native payment smoke test](tests/ios/quarterly-payment.yaml), use **only a disposable real-mode simulator**. Unlock a zero-opening profile, record one 1,000 MAD “Client work” inflow at 5%, and leave Home open. Run `maestro --device "$QA_UDID" test -e DISPOSABLE_LEDGER_QA=yes tests/ios/quarterly-payment.yaml`. The flow cancels once, records a partial payment, checks its Taxes drill-down and corrects the mistaken test payment. The full history retains the correction. Do not pass the PIN through Maestro or save it in test artifacts.
