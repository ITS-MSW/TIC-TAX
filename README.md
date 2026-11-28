# TIC-TAX

TIC-TAX is rebuilding its offline freelance ledger in the existing Expo app. Home, Runway and Regrets are accessible from the tab bar. The feature inventory and the reference commit for the working ledger are in [the rebuild backlog](BACKLOG.md).

## Development

Install dependencies with `bun install`. Run `bun dev` and press `i` to open the installed development client on the iOS simulator. Use `bun run typecheck` and `bun run lint` to check changes.

Home → Mirage (flask icon) → Components opens the development catalog. Its deep link is `tictax://dev`.

Set `EXPO_PUBLIC_MIRAGE=true` in `.env` to use Home’s local fixture during development. Reload the development client after changing the flag. The Mirage control on Home selects a scenario or resets edits. Turning it off leaves Home empty until local persistence is implemented. See the [Home and data spec](docs/specs/home-capital.md).
