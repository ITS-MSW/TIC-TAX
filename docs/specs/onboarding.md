# Stillia onboarding and app lock

The [local ledger](local-ledger.md) supersedes session-only storage after unlock. Its opening is initialized once per native ledger, not once per session.

Approved.

Mirage is a development-only, in-memory fixture. On launch, reload, deep link and foreground return, show the requested route immediately. Do not read or write the real setup, apply its balance to the fixture, or establish an unlocked real session. Changing modes requires reloading the bundle. A production build always uses the real gate.

With Mirage off, first launch has three steps:

1. Use the supplied welcome composition. Center a large, full-color Stillia with round sunglasses and an extended crewneck. Set the welcome heading, brief ledger introduction and circular Next arrow on her shirt. Tapping Stillia lifts or lowers her glasses.
2. On Next, fade out the welcome poster while the PIN prompt and keypad settle into place on the lilac canvas. With Reduced Motion, use a fade alone. Anchor the keypad above the bottom safe area and show Stillia in a larger circular shoulder crop for PIN setup, confirmation and unlock. Show confirmation, retries and returning-user unlock immediately. Push her glasses onto her hair so she can visibly close her eyes during entry. Keep the on-page digit keypad, delete key, six masked positions and automatic submission on the sixth digit. A mismatch lets the user try again. Respect reduced motion.
3. Stillia asks for the initial account balance in MAD on the lilac onboarding canvas. Place the amount field and save action directly under the prompt, within reach when the system keyboard opens. Accept zero and signed amounts using the existing money parser. Saving completes setup and displays that amount on Home. Keep existing transactions, subscriptions, goals and prior daily closes.

Honor the existing setup record. If it contains a balance but no PIN, require PIN creation and confirmation before opening; preserve the balance without prompting for it again. If it already has a PIN, always require that PIN, including when the balance step was interrupted. Resume at the balance only after unlocking. A completed profile never repeats welcome or balance.

On subsequent real cold starts, reloads and returns after at least 60 seconds in the background, require the configured unlock method before displaying the ledger or a directly opened route. Cover private content when the app becomes inactive. A shorter interruption resumes an already unlocked session at the same route and draft. See [returning to a draft](sheets-attachments-and-resume.md). A wrong PIN keeps the app locked. After five consecutive wrong attempts, wait one minute before trying again. Another wrong attempt starts a new one-minute delay. Persist the delay across relaunches and clear the counter after a correct PIN.

Use a salted PIN verifier in device-protected storage on iOS and Android. Write setup state so an interrupted setup can resume without replacing an existing PIN. A storage error keeps protected routes closed and offers a retry. On the web preview, use a browser-local verifier with the same gate on reload. Keep PINs out of logs, URLs, screenshots and plaintext storage.

Persist the opening balance as the baseline for the current session-based ledger. Seed it once per fresh ledger session. Unlocking an existing session must preserve that session’s edits. Durable storage for subsequent ledger activity follows the existing ledger storage spec.

The root layout owns the access check for all app routes. Reuse Stillia, the existing sheet-independent page layout, shared buttons and fields, and the capital store. Verify first setup, confirmation mismatch, an interrupted setup, cold launch through a direct link, background return, wrong and correct PINs, and an opening balance of zero.
