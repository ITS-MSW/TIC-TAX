# Fingerprint unlock

Approved.

## Using the app

After completing setup and entering or confirming their TIC-TAX PIN, users can turn on biometric unlock in Home settings on a supported device. The setting is off by default. The system handles enrolled fingerprints, Touch ID or Face ID. Users can turn the feature off in the same sheet.

On the next launch or return from the background, prompt once for biometrics. A successful scan opens the same ledger as a successful PIN entry. Canceling or failing leaves the PIN keypad ready for input, with a button to retry the scan. A user who changes their device's biometric enrollment can use their TIC-TAX PIN and enable biometric unlock again.

## Lock and storage

`appLock.ts` owns registration and verification. Bind a random device-local credential to the current app lock. Use the existing Expo SecureStore package to check biometric availability and require system authentication to read that credential. Keep the existing PIN verifier and retry deadline. Older lock records start with biometrics off. The OS handles biometric samples.

`OnboardingSession` owns the prompt and keypad fallback. `AppGate` continues to cover private content and relock on background. Discard results from a session that has since closed. Web uses the PIN flow and Mirage bypasses real credentials. Configure the Face ID permission message through the existing SecureStore plugin.

## Verification

Exercise opt-in, relaunch and background return, successful unlock, cancellation and PIN fallback, retry, changed enrollment, disabling and PIN cooldown. Verify unsupported devices and web can still use the PIN, and that Mirage never prompts. Report simulator and emulator results separately from physical-device checks.

On the Android API 37 emulator, Home settings registered an enrolled fingerprint. Both a cold launch and a return from the background presented the system prompt. Canceling returned to the keypad. Retrying with the enrolled fingerprint opened the original 420 MAD ledger. Five incorrect PINs also blocked a biometric retry during the cooldown. Adding another fingerprint invalidated the credential. The correct PIN opened the same ledger and allowed enrollment again. Turning biometric unlock off restored the PIN-only keypad on the next return.

The real web preview completed setup and unlocked with its existing PIN after reload. The Mirage web preview opened Home directly. Neither settings sheet displayed a biometric control on web.
