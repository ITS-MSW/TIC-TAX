import { useContext, useEffect, useRef, useState } from "react";
import { AppState, Switch, View } from "react-native";
import { getSetup, setBiometricUnlock } from "@/src/components/data/appLock";
import { biometricsAvailable } from "@/src/components/data/biometricStorage";
import { PinSession } from "@/src/components/screens/onboarding/PinSession";
import { Typography } from "@/src/components/ui/Typography";
import { useResolveClassNames } from "uniwind";

export function BiometricSetting() {
  const verifier = useContext(PinSession);
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const mounted = useRef(false);
  const trackOff = useResolveClassNames("bg-text/30");
  const trackOn = useResolveClassNames("bg-primary");
  const thumb = useResolveClassNames("bg-text");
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

  const showSetting = enabled !== null && (enabled || biometricsAvailable());
  if (!showSetting && !error) return null;

  return (
    <View className="gap-gap border-b border-edge pb-gap">
      <Typography variant="label">Security</Typography>
      {showSetting && (
        <View className="min-h-control flex-row items-center justify-between gap-gap rounded-inner bg-text/10 px-3">
          <Typography variant="label">Biometric unlock</Typography>
          <Switch
            accessibilityLabel="Biometric unlock"
            accessibilityState={{ checked: enabled, disabled: busy }}
            value={enabled}
            disabled={busy}
            onValueChange={() => void toggle()}
            trackColor={{
              false: trackOff.backgroundColor,
              true: trackOn.backgroundColor,
            }}
            thumbColor={thumb.backgroundColor}
          />
        </View>
      )}
      {!!error && <Typography accessibilityRole="alert">{error}</Typography>}
    </View>
  );
}
