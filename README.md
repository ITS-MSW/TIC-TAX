# TIC-TAX

TIC-TAX is rebuilding its offline freelance ledger in the existing Expo app. Home, Runway and Regrets are accessible from the tab bar. The feature inventory and the reference commit for the working ledger are in [the rebuild backlog](BACKLOG.md).

## Development

Install dependencies with `bun install`. Run `bun dev` and press `i` to open the installed development client on the iOS simulator. Use `bun run typecheck` and `bun run lint` to check changes.

Open **Components** from Home in development, or use the deep link `tictax://dev`. The component examples keep their data in memory.

The shell uses Expo Router, React Native, Uniwind and Phosphor icons. It leaves the existing on-device SQLite file untouched. The [storage notes](docs/offline-mode.md) describe the schema for the rebuild.
