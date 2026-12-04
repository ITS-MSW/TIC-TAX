import { useContext, useEffect, useRef, useState } from "react";
import { AppState } from "react-native";
import { getSetup, setBiometricUnlock } from "@/src/components/data/appLock";
import { biometricsAvailable } from "@/src/components/data/biometricStorage";
import { PinSession } from "@/src/components/screens/onboarding/PinSession";
import { Button } from "@/src/components/ui/Button";
import { Typography } from "@/src/components/ui/Typography";

export function BiometricSetting() {
  const verifier = useContext(PinSession);
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    let current = true;
    getSetup().then((step) => {
      if (current) setEnabled(step === "biometric");
    }).catch(() => {
      if (current) setError("Couldn’t load biometric settings.");
    });
    return () => { current = false; mounted.current = false; };
  }, []);

  async function toggle() {
    if (enabled === null || busy) return;
    if (!enabled && !verifier) {
      setError("Unlock with your TIC-TAX PIN to enable biometrics.");
      return;
    }
    setBusy(true);
    setError("");
    let interrupted = false;
    const lifecycle = AppState.addEventListener("change", state => {
      if (state === "background") interrupted = true;
    });
    try {
      await setBiometricUnlock(!enabled, verifier, () => mounted.current && !interrupted && AppState.currentState !== "background");
      if (mounted.current) setEnabled(!enabled);
    } catch {
      if (mounted.current) setError("Couldn’t change biometric unlock. Try again.");
    } finally {
      lifecycle.remove();
      if (mounted.current) setBusy(false);
    }
  }

  return (
    <>
      {enabled !== null && (enabled || biometricsAvailable()) && (
        <Button
          secondary
          fullWidth
          loading={busy}
          label={enabled ? "Turn off biometric unlock" : "Enable biometric unlock"}
          onPress={toggle}
        />
      )}
      {!!error && <Typography accessibilityRole="alert">{error}</Typography>}
    </>
  );
}
