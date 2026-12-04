# Sheets, attachments and returning to a draft

## Sheets

Opening a sheet keeps the current screen visible through the existing backdrop. The page, selected row and scroll position stay still. The panel slides from the bottom and dismisses from its current position, including when a user reverses a gesture. With reduced motion enabled, the panel appears and dismisses without travel.

Keep the controlled `Sheet` API for its existing consumers. Present these in-context sheets in the app’s overlay layer above navigation and below the privacy cover. Give each presentation a stable size appropriate to its contents. Scroll long bodies and keep the footer, keyboard and bottom safe area usable. Keep the outgoing title, body and footer together until dismissal finishes. Preserve Android Back, backdrop tap, accessible close, focus restoration and drag dismissal. Use the existing theme tokens.

Today `Sheet.tsx` opens a separate native modal and uses measured panel height as its animation distance. `SheetBody.tsx` freezes only the body on exit. Android window blur also activates the opaque cover in `AppGate.tsx`. Reproduce the blank backdrop and distinguish focus loss from panel resizing on Android before replacing either behavior.

## Returning to the app

After a successful unlock, keep the navigator, current tab, sheet and unsaved fields mounted while the process lives. Cover private content immediately on leaving the app, including any open overlay. A return in **under 60 seconds** resumes the same interaction. At 60 seconds or more, require the existing biometric or PIN check before revealing that same interaction. A cold start always requires authentication for an enrolled user. The grace period never grants access to a locked session. Canceled prompts, cooldowns and stale authentication results retain their existing protections.

`AppGate` currently removes the navigator in the background and changes the session key. It should instead own the elapsed-background decision and privacy cover. `OnboardingSession` and the existing lock service continue to own authentication. A sheet or biometric prompt cannot start a new unlocked session. Preserve drafts in process memory only. This updates the immediate-background-relock behavior in the onboarding and fingerprint specs.

## Attachments

Use the same paperclip flow for inflows and outflows. The paperclip opens an in-app choice. Offer already attached local receipts for reuse, a photo picker for receipt images, and an explicit **Browse files** for a new PDF or other supported document. The photo path should open the platform photo picker where available. Android grants access to arbitrary documents through its system picker when the user chooses Browse files. [Android document access](https://developer.android.com/training/data-storage/shared/documents-files)

Keep the current amount, description, client, date where present, and previous attachment on cancellation. On selection, return to the same draft. If authentication is due, finish it before revealing the form. A stale picker result cannot populate a different transaction. Reuse the file type checks, app-private import and cleanup in `invoice.ts` and draft ownership in `useInvoiceDraft.ts`. Replacing, removing or abandoning an attachment must preserve any receipt already saved to another transaction. Web retains its browser file picker.

## Empty states

Add one purpose-built `EmptyState` in `src/components/ui/` using the existing `Icon` and `Typography`. Center a relevant decorative icon above one short accessible message within the empty section. Keep section headers, filters and existing add actions usable. Cover transaction preview and history, inflow tax history, spending breakdown, goals, subscriptions, purchase items and preset management wherever an empty collection is displayed. Keep valid zero balances, loading and failure states distinct.

## Acceptance

- Record the same sheet interactions before and after on Android. Check Home, Runway, purchase preview, analytics and the component catalog, including history to details, keyboard show/hide, rapid reopen, canceled drag, dismissal and reduced motion. Compare the underlying page and panel at matching points. Keep review recordings outside the repository. Check web at narrow and desktop widths with a cold cache and throttling.
- Exercise quick return, expiry, canceled authentication, notification shade, biometric prompt and cold launch on a disposable native installation. Check that privacy covers the full app and no interaction reaches the ledger while locked.
- Exercise receipt selection and cancellation in both transaction forms, including a long picker visit, replacement and removal. Reopen saved details and confirm the correct receipt is still available.
- Check the shared empty state with empty, populated and filtered data, large text and both appearances. Run the existing checks and report which behavior was verified on each platform.

## Verification

- On a disposable Android 14 emulator, the previous client showed a uniform gray area behind Outflow. Opening the same sheet over the same ledger on the updated client kept Home visible. Both interactions were recorded.
- A photo selected in Outflow returned to the entered name and amount. After saving it, Inflow could reuse the same receipt. Canceling Browse files and switching to the launcher briefly both preserved the draft and its existing receipt.
- After more than 60 seconds in the document picker, selecting a PDF returned to the PIN prompt. Unlock restored Inflow with the chosen PDF, client, name and amount. The saved photo and PDF in app-private storage matched the source files by SHA-256.
- On the final Android client, canceling the biometric prompt after a long picker visit kept the draft locked. Retrying with an enrolled emulator fingerprint restored Outflow and the selected PDF. Opening and closing the notification shade kept that draft. After save, transaction history showed the original document name, `Receipt.pdf`, and its Open invoice action.
- At 390 and 1440 pixels wide, Outflow kept Home visible and Escape dismissed the nested receipt sheet. Focus returned to the paperclip. Cold-load layout shift on Home, Analytics and Runway stayed level or decreased under network throttling. Gorhom emitted a scroll-ref warning on web during interaction.
- On Android, transaction history kept its detail sheet after a short drag and dismissed after a full drag. The purchase preview, subscription form, goal form and catalog entry sheet opened. The preset manager opened and closed with Android animations disabled. Removing a reused receipt from a new draft preserved the saved file. A cold launch requested authentication again.
- The Android goal list centered its icon and message at 145% font size in dark mode. Web Home, Analytics, Runway and preset empty states exposed their messages and add actions in light and dark themes. At both web widths, selecting Empty and dismissing the preset manager with Escape also worked with reduced motion enabled.
- TypeScript, ESLint, the existing 21 tests and the local Android debug build passed. The hardware-specific checks used Android emulation. Physical devices and iOS were outside this verification run.
