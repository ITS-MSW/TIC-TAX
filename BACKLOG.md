# TIC-TAX release backlog

**Approved for local implementation, 2026-12-02.** MSW approved all three linked specs and defaults. No push to main or release is authorized. The real ledger stays on the device permanently: no cloud database, backend, account or sync.

## Approved v1 work

| Approved behavior | What counts as done |
| --- | --- |
| [Durable local ledger](docs/specs/local-ledger.md) | With Mirage off, the PIN opens a fresh SQLite ledger based on the accepted screens. Entries, receipts, corrections, billing and goal allocations survive an offline restart. |
| [Reverse a mistaken transaction](docs/specs/transaction-reversal.md) | One confirmed correction removes the posting’s financial effect without deleting the original, its attachment or a scheduled month’s posting key. History explains the change. |
| [Quarterly inflow tax and payments](docs/specs/quarterly-inflow-tax.md) | Pick a rate per receipt of income. See every quarter still owed, confirm money actually paid and find that payment under Taxes in Analytics. No second deduction from spendable cash. |

Read the three specs together: the ledger owns durable writes; reversal owns correction semantics; the tax spec owns reserve, payment and forecast math. The examples and acceptance checks are proposed release tests, not results. Before any separate release decision, exercise all three together on a disposable real-mode profile, offline, through a cold launch.

## Already present in the working checkout

- **Home and activity:** [Home money](docs/specs/home-money.md) and [transaction details](docs/specs/transaction-details.md) supersede the fixed expense categories, a ten-row list and the old entry sheet. Use editable direction-specific presets, eight recent entries and See all. A recorded inflow can have a client; either direction can carry a PDF or receipt. The [capital chart](docs/specs/home-capital.md) shows actual closing balances, not outstanding invoices.
- **Runway and Preview purchase:** [Runway](docs/specs/runway.md) includes tax-inclusive subscription burn, horizon comparison and optional scheduled charges. [Regrets](docs/specs/regrets.md) is a purchase sheet over Runway, not a fourth destination or the third tab. Drafts remove items visibly and only Execute posts. The former cents/MAD and cumulative-spend forecast discrepancies are not open rebuild tasks. Its fixed 1% invoice estimate *is* superseded by the approved tax spec.
- **Analytics and goals:** [Analytics](docs/specs/analytics.md) is the third tab after Home and Runway. Spending counts effective, dated outflows. [Goals](docs/specs/analytics-goals.md) earmark spendable funds, not expenses. Native real-mode financial writes are durable after PIN unlock; Mirage stays in memory.
- **Shell and startup:** the [development component catalog](docs/specs/design-system-foundations.md), [Stillia](docs/specs/stillia.md) and [PIN gate](docs/specs/onboarding.md) are in place. The real-mode gate and isolated Mirage supersede the old Mirage-only PIN checklist. iOS enrollment, persisted setup, cold unlock and return via deep link were exercised on a disposable simulator (local commits `220b257`, `c62e020`; [mode-switch matrix](tests/ios/startup-modes.yaml)). This is not physical-device, Android or future SQLite migration verification.

## Later or conditional

**Next version:** unpaid invoices and settlement of the same invoice when the client pays. In v1, log received money only. A local attachment is evidence for an existing posting, never a receivable.

**Unresolved if USD is retained:** the current FX provider requires attribution; its placement is undecided ([Home money](docs/specs/home-money.md)). Settings is a proposal, not an accepted change. MAD bookkeeping and offline access must not depend on an FX fetch.

The former ledger at `9d2b7f8` and [original product outline](PRODUCT.md) are historical references, not implementation instructions. Keep unrelated accepted UI work intact.
