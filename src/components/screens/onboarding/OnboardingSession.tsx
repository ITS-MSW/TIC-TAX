import { useEffect, useEffectEvent, useRef, useState, type PropsWithChildren } from "react";
import {
  ActivityIndicator,
  AppState,
  Keyboard,
  StyleSheet,
  View,
} from "react-native";
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  FadeOut,
  ReduceMotion,
  useReducedMotion,
} from "react-native-reanimated";
import { OnboardingForm } from "./OnboardingForm";
import { OpeningBalance } from "./OpeningBalance";
import {
  createPin,
  getSetup,
  saveOpeningBalance,
  verifyPin,
  verifyBiometric,
} from "@/src/components/data/appLock";
import { applyOpeningBalance, lockLedger } from "@/src/components/data/capital";
import { LedgerPage } from "@/src/components/layout/LedgerPage";
import { Button } from "@/src/components/ui/Button";
import { biometricsAvailable } from "@/src/components/data/biometricStorage";
import { PinSession } from "./PinSession";
import { OnboardingPoster } from "./OnboardingPoster";
import { PinKeypad } from "./PinKeypad";
import { Typography } from "@/src/components/ui/Typography";
import { parseCapital } from "@/src/lib/money";

const easeOut = Easing.bezier(0.23, 1, 0.32, 1);
const enterPin = FadeInDown.duration(250).easing(easeOut);
const fadeIn = FadeIn.duration(180)
  .easing(easeOut)
  .reduceMotion(ReduceMotion.Never);
const fadeOut = FadeOut.duration(180)
  .easing(easeOut)
  .reduceMotion(ReduceMotion.Never);

type Step =
  | "loading"
  | "error"
  | "welcome"
  | "create"
  | "confirm"
  | "unlock"
  | "balance"
  | "open";
export function OnboardingSession({ children }: PropsWithChildren) {
  const [step, setStep] = useState<Step>("loading");
  const [attempt, retry] = useState(0);
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [leavingWelcome, setLeavingWelcome] = useState(false);
  const [biometric, setBiometric] = useState(false);
  const [pinVerifier, setPinVerifier] = useState<string | null>(null);
  const reduced = useReducedMotion();
  const working = useRef(false);
  const firstPin = useRef("");
  const setupVerifier = useRef<string | null>(null);
  const alive = useRef(false);
  const promptOnReturn = useEffectEvent(() => { void scan(); });
  useEffect(() => {
    alive.current = true;
    let active = true;
    getSetup().then(
      (initialStep) => {
        if (!active) return;
        if (initialStep === "biometric") {
          setStep("unlock");
          if (biometricsAvailable()) {
            setBiometric(true);
            promptOnReturn();
          }
        } else setStep(initialStep);
      },
      () => {
        if (active) setStep("error");
      },
    );
    return () => {
      active = false;
      alive.current = false;
      lockLedger();
      firstPin.current = "";
      setupVerifier.current = null;
    };
  }, [attempt]);

  const isPin = step === "create" || step === "confirm" || step === "unlock";
  function next(to: Step) {
    setValue("");
    setError("");
    setStep(to);
  }
  function open(cents: number) {
    if (!alive.current) return;
    applyOpeningBalance(cents);
    Keyboard.dismiss();
    next("open");
  }
  async function scan() {
    if (working.current) return;
    const isCurrent = () => alive.current && AppState.currentState !== "background";
    working.current = true;
    setBusy(true);
    setValue("");
    setError("");
    try {
      const result = await verifyBiometric(isCurrent).catch(() => ({
        error: "Enter your PIN or retry biometric unlock.",
      } as const));
      if (!isCurrent()) return;
      if ("cents" in result && result.cents !== undefined) open(result.cents);
      else {
        if ("expired" in result && result.expired) setBiometric(false);
        setError(result.error);
      }
    } catch {
      if (isCurrent()) next("error");
    } finally {
      working.current = false;
      if (alive.current) setBusy(false);
    }
  }
  async function submit(entry = value) {
    if (working.current) return;
    if (isPin && !/^\d{6}$/.test(entry)) {
      setError("Enter six digits.");
      return;
    }
    if (step === "create") {
      firstPin.current = entry;
      next("confirm");
      return;
    }
    if (step === "confirm" && firstPin.current !== entry) {
      firstPin.current = "";
      next("create");
      setError("PINs didn’t match. Choose your PIN again.");
      return;
    }
    working.current = true;
    setBusy(true);
    try {
      if (step === "confirm") {
        const record = await createPin(entry);
        if (!alive.current) return;
        firstPin.current = "";
        setPinVerifier(record.verifier);
        if (record.openingCents !== null) {
          open(record.openingCents);
          return;
        }
        setupVerifier.current = record.verifier;
        Keyboard.dismiss();
        next("balance");
      } else if (step === "unlock") {
        const result = await verifyPin(entry);
        if (!alive.current) return;
        if (result.record) {
          setPinVerifier(result.record.verifier);
          if (result.record.openingCents !== null)
            open(result.record.openingCents);
          else {
            setupVerifier.current = result.record.verifier;
            Keyboard.dismiss();
            next("balance");
          }
        } else {
          setValue("");
          setError(result.error);
        }
      } else if (step === "balance") {
        const cents = parseCapital(entry);
        if (cents === null) {
          setError("Enter a balance in MAD.");
          return;
        }
        open(await saveOpeningBalance(setupVerifier.current, cents));
      }
    } catch {
      if (alive.current) {
        firstPin.current = "";
        setupVerifier.current = null;
        next("error");
      }
    } finally {
      working.current = false;
      if (alive.current) setBusy(false);
    }
  }
  if (step === "open") return <PinSession value={pinVerifier}>{children}</PinSession>;
  if (step === "loading" || step === "error")
    return (
      <LedgerPage>
        <View className="flex-1 items-center justify-center gap-gap px-page">
          {step === "loading" ? (
            <ActivityIndicator accessibilityLabel="Opening TIC-TAX" />
          ) : (
            <>
              <Typography accessibilityRole="alert">
                Couldn’t load your setup.
              </Typography>
              <Button
                pill
                label="Try again"
                onPress={() => {
                  next("loading");
                  retry((n) => n + 1);
                }}
              />
            </>
          )}
        </View>
      </LedgerPage>
    );
  return (
    <View style={{ flex: 1, backgroundColor: "#e8dcf2" }}>
      {step === "welcome" ? (
        <Animated.View
          key="welcome"
          exiting={fadeOut}
          style={[StyleSheet.absoluteFill, { zIndex: 1 }]}
        >
          <OnboardingPoster
            onNext={() => {
              setLeavingWelcome(true);
              next("create");
            }}
          />
        </Animated.View>
      ) : (
        <Animated.View
          key={step === "balance" ? "balance" : "pin"}
          style={{ flex: 1 }}
          entering={leavingWelcome ? (reduced ? fadeIn : enterPin) : undefined}
        >
          <OnboardingForm
            step={step}
            privateEntry={isPin && value.length > 0}
          >
            {step === "balance" ? (
              <OpeningBalance
                value={value}
                busy={busy}
                error={error}
                onSave={() => void submit()}
                onChange={(text) => {
                  setValue(text);
                  setError("");
                }}
              />
            ) : (
              <PinKeypad
                key={step}
                value={value}
                disabled={busy}
                onBiometric={step === "unlock" && biometric ? scan : undefined}
                error={error}
                onChange={(digits) => {
                  if (working.current) return;
                  setError("");
                  setValue(digits);
                  if (digits.length === 6) void submit(digits);
                }}
              />
            )}
          </OnboardingForm>
        </Animated.View>
      )}
    </View>
  );
}
