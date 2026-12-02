# TIC-TAX

TIC-TAX is rebuilding its offline freelance ledger in the existing Expo app. Home, Runway and Regrets are accessible from the tab bar. The feature inventory and the reference commit for the working ledger are in [the rebuild backlog](BACKLOG.md).

## Development

Install dependencies with `bun install`. Run `bun dev` and press `i` to open the installed development client on the iOS simulator. Use `bun run typecheck` and `bun run lint` to check changes.

Home → Mirage (flask icon) → Components opens the development catalog. Its deep link is `tictax://dev`.

Set `EXPO_PUBLIC_MIRAGE=true` in `.env` to use the local fixture during development. Reload the development client after changing the flag. Mirage opens directly without touching real setup; its control on Home selects a scenario or resets fixture edits. Outside Mirage, set up a PIN and opening balance once, then unlock with the PIN on later launches. See the [onboarding spec](docs/specs/onboarding.md) and [Home and data spec](docs/specs/home-capital.md).
