import { useEffect, useRef, useState, type PropsWithChildren } from "react";
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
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
} from "@/src/components/data/appLock";
import {
  applyOpeningBalance,
  mirageEnabled,
} from "@/src/components/data/capital";
import { LedgerPage } from "@/src/components/layout/LedgerPage";
import { Button } from "@/src/components/ui/Button";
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
  const reduced = useReducedMotion();
  const working = useRef(false);
  const firstPin = useRef("");
  const setupVerifier = useRef<string | null>(null);
  const alive = useRef(false);
  useEffect(() => {
    alive.current = true;
    let active = true;
    getSetup().then(
      ({ hasPin, openingCents }) => {
        if (!active) return;
        if (mirageEnabled && hasPin) setStep("unlock");
        else if (mirageEnabled && openingCents !== null) setStep("create");
        else if (openingCents !== null) {
          applyOpeningBalance(openingCents);
          setStep("open");
        } else setStep(hasPin ? "balance" : "welcome");
      },
      () => {
        if (active) setStep("error");
      },
    );
    return () => {
      active = false;
      alive.current = false;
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
  if (step === "open") return children;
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
              next(mirageEnabled ? "create" : "balance");
            }}
          />
        </Animated.View>
      ) : (
        <Animated.View
          key={step === "balance" ? "balance" : "pin"}
          style={{ flex: 1 }}
          entering={leavingWelcome ? (reduced ? fadeIn : enterPin) : undefined}
        >
          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={
              step === "balance" && Platform.OS === "ios"
                ? "padding"
                : undefined
            }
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
          </KeyboardAvoidingView>
        </Animated.View>
      )}
    </View>
  );
}
