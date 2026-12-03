# Android over-the-air updates

## Release behavior

The first OTA-capable release is a production APK. Install it over the current app using the existing Android package ID and signing key so the ledger, PIN and biometric preference survive the upgrade.

After that, each push to `main` targets Android production. When a successful production APK has the same native fingerprint, publish the JavaScript and assets to its production channel. When there is no matching build, produce a new APK with the change embedded. Devices running an older native runtime remain on their last compatible update.

Expo checks for updates on launch. The ledger opens from the installed bundle or a previously downloaded update, including offline. A downloaded update takes effect on a subsequent cold launch. An update must never force a reload while someone is entering a transaction.

## Implementation

- Install the SDK-compatible `expo-updates` package. In `app.json`, use the existing EAS project’s update URL and a fingerprint runtime policy for Android. Advance the Android version code for the first upgrade.
- Assign the `production` channel in `eas.json`. Keep Expo’s default launch behavior so the app gate and ledger need no update-handling code.
- In `.eas/workflows/android-production.yml`, use Expo’s fingerprint and build lookup jobs for the Android production profile. Route a successful lookup to either the update or the APK build. A lookup error must fail the workflow.

## Verification

- Validate the resolved Expo configuration, native fingerprint and workflow schema. Check the matching-build, missing-build and failed-lookup paths.
- For device acceptance, install the signed APK over an existing installation, unlock it and confirm the existing ledger opens offline. After a compatible production update, verify that a later cold launch loads it and the ledger still opens offline. Record device and cloud results when observed.

## Local verification

Expo resolved Android version code 4 with updates enabled, an on-launch check and a 0 ms launch wait. In a clean source copy, editing `HomeScreen.tsx` preserved the Android runtime fingerprint. Editing `PinVerifierModule.kt` changed it.

The workflow passed Expo’s published schema. Local checks covered the matching build, missing build and failed lookup. TypeScript and ESLint passed. The first signed upgrade and a subsequent OTA cold launch still require device verification.
