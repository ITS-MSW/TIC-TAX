# The on-device ledger

**Approved by MSW, 2026-12-02.** The real mobile app must work in airplane mode, including its attached documents. Use a fresh on-device SQLite database shaped by the accepted pages, not the retired schema. There is no remote ledger, account or sync, now or later. This specifies behavior and write boundaries, not a database setup or a package choice.

## What survives closing the app

| Existing flow | Durable facts the next launch needs |
| --- | --- |
| [Home](home-capital.md) and [activity](transaction-details.md) | Opening cash and local day; dated balance corrections; posted entries with stable IDs, signed integer MAD cents, local business date and ordering key, direction/kind, name and icon snapshots, optional client and one attachment. Keep the original posting, cancellation record and any tax or billing source even if its preset or subscription disappears. |
| Presets | Stable ID, direction, name, icon and optional usual amount. A preset edit affects new drafts only. A copied entry is not a live reference to a preset. |
| [Runway](runway.md) | Subscription identity, creation order, name, base monthly cents, optional rate, billing day and next due date. Each billed month retains its own key and actual dated, tax-inclusive charge. |
| [Goals](analytics-goals.md) | Goal ID, name, target cents, optional deadline and current allocation cents. Validate a funding change against the latest available funds inside the write. |
| [Regrets](regrets.md) and [Analytics](analytics.md) | Each executed item becomes its own Sandbox outflow. An unexecuted purchase remains a session draft. Forecasts, spending and tax summaries read the same postings; a screen total is not an independent balance. |
| [Inflow tax](quarterly-inflow-tax.md) and [reversals](transaction-reversal.md) | Historical per-row tax snapshots, payment-to-quarter links, correction links and committed operation keys. |

Store monetary values as integer MAD cents and reject invalid or unsafe inputs, arithmetic and sums before committing. Display conversion never modifies them. Keep a stable local calendar date even when the time zone changes; a separate creation sequence or timestamp distinguishes same-day writes. Never invent a date for an undated reference record. Show loading, empty and storage failure as distinct states; a failed read is not zero cash.

**Balances.** Opening and subsequent balance edits are not income, spending or tax assessments. when setting today’s cash, store the signed difference between the entered amount and current cash as a dated adjustment. Derive closes from the opening plus effective deltas (or atomically maintain an equivalent projection). Carry forward quiet days. Correcting an earlier error then changes that day’s close and later closes by its delta; do not rewrite earlier facts. Home’s 30-day view is a window, not a cutoff on financial history.

## Open the right store exactly once

1. Before opening real financial data, run the existing [real PIN gate](onboarding.md). Keep the verifier and retry state in device-protected storage, not SQLite. On a fresh profile complete enrollment and signed opening balance; a legacy profile with only a balance needs a confirmed PIN, not a new balance. A stored PIN with incomplete setup must unlock before finishing.
2. After unlock, if this fresh ledger has never been initialized, insert the saved opening **once**, with an initialized marker in the same transaction. Zero and negative are valid; missing is not zero. An interrupted insert retries both or neither. Subsequent unlocks hydrate first and never overwrite a changed ledger with the setup balance. Retain the protected setup record; unexpected corruption or incompatible existing data stops opening with a recoverable error, not an automatic reset.
3. Development Mirage remains an in-memory adapter with its own attachments, fixture and scenarios. It never opens the real database, reads or writes real setup/files, or creates an unlocked real session. Switching back goes through the real gate. A real profile must not start with fixture activity or import the retired ledger. The web preview does not establish native durability.

## Posting, catch-up and documents

A confirmed action carries a stable operation key across double taps, uncertain success and retry. Serialize validation and mutation in a SQLite transaction: write the posting and all related financial effects or none, and notify screens after commit. Reject a stale or conflicting request rather than substituting a new amount. Give each executed purchase item its own key; if the second fails, the first stays posted and only the unsaved suffix remains to retry. A retry of an already-committed item acknowledges it without reposting.

Reconcile billing after unlock, on foreground and at local midnight. Before editing/removing a service, reconcile dates already due under its prior terms. Starting from its durable cursor, post every missed due month, even outside the chart window, on its actual local due date (day 31 clamps to month end). Each service/month has one durable claim. Commit claim, snapshot of base/rate/tax/total, charge and cursor advance together per month. A stopped or restarted pass resumes safely. Reversal does not free a claim; clearing a schedule or deleting the service stops future charges, never past ones. An unscheduled service still contributes to burn.

A native picker cache URI or web blob URL is not durable. Copy the chosen PDF/image into private, non-cache app storage under an app-generated ID, keeping its original filename and MIME type for details. Proposed ordering: prepare and verify the complete file before committing its relative reference; on failure leave the draft available and publish no posting. On crash, reclaim unreferenced app-owned files after checking committed references and active drafts. Never delete the user’s source or a committed attachment when canceling a picker, reversing a posting or resetting Mirage. If a committed file can’t be read, show it as unavailable; do not hide or reverse the financial entry.

## Acceptance

- On a disposable real profile, migrate zero and negative openings, interrupt initialization, retry, post an entry and relock. Deep link, kill and relaunch offline: PIN first, one opening, one entry, identical cash; a locked or failed open reveals no balances.
- Record an attached inflow, an outflow, a cash correction, a preset, a goal allocation, a service and an executed purchase. Kill the app, clear temporary picker files and reopen offline. Verify each in its owning screen, open the attachment, match Home closes to entries and match spending and Runway to the same ledger.
- Switch to Mirage, change and reset its fixture. Return to real mode: the real PIN, file and every real row are unchanged. Neither mode lists the other’s files or rows.
- With a Jan 31 monthly due day, reopen on March 31 of a non-leap year. Expect Jan 31, Feb 28 and Mar 31 once each. Interrupt before and after commit, replay foreground/startup, reverse February and edit April’s price: no second February, historical snapshots unchanged, April uses the new price.
- Simulate disk-full/file-copy failure, duplicate taps, uncertain commit acknowledgement and a purchase failing midway. No partial financial effects, dangling published attachment or duplicate rows; on retry only missing effects appear.
