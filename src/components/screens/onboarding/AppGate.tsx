import {
  createContext,
  useEffect,
  useState,
  type PropsWithChildren,
} from "react";
import { AppState, BackHandler, Keyboard, Platform, View } from "react-native";
import {
  closeLedger,
  lockLedger,
  mirageEnabled,
} from "@/src/components/data/capital";
import { PinSession } from "./PinSession";
import { OnboardingSession } from "./OnboardingSession";

const RETURN_GRACE_MS = 60_000;
export const PrivateContentVisible = createContext(true);

type Session =
  | { status: "initial" | "locked" }
  | { status: "open"; verifier: string | null };

export function AppGate({ children }: PropsWithChildren) {
  return mirageEnabled ? children : <RealGate>{children}</RealGate>;
}

function RealGate({ children }: PropsWithChildren) {
  const [state, setState] = useState(AppState.currentState);
  const [focused, setFocused] = useState(true);
  const [session, setSession] = useState<Session>({ status: "initial" });
  const [authGeneration, newAuthAttempt] = useState(0);

  useEffect(() => {
    let backgroundAt: number | undefined;
    const change = AppState.addEventListener("change", (next) => {
      if (next === "background" && backgroundAt === undefined) {
        backgroundAt = Date.now();
        Keyboard.dismiss();
        newAuthAttempt((previous) => previous + 1);
      }
      if (next === "active" && backgroundAt !== undefined) {
        const elapsed = Date.now() - backgroundAt;
        backgroundAt = undefined;
        if (elapsed < 0 || elapsed >= RETURN_GRACE_MS) {
          closeLedger();
          setSession((previous) =>
            previous.status === "open" ? { status: "locked" } : previous,
          );
        }
      }
      setState(next);
    });
    const blur =
      Platform.OS === "android" &&
      AppState.addEventListener("blur", () => setFocused(false));
    const focus =
      Platform.OS === "android" &&
      AppState.addEventListener("focus", () => setFocused(true));
    return () => {
      change.remove();
      if (blur) blur.remove();
      if (focus) focus.remove();
      lockLedger();
    };
  }, []);

  const foreground = state === "active" && focused;
  const privateVisible = foreground && session.status === "open";
  useEffect(() => {
    if (privateVisible) return;
    const back = BackHandler.addEventListener("hardwareBackPress", () => true);
    return () => back.remove();
  }, [privateVisible]);

  return (
    <PrivateContentVisible value={privateVisible}>
      <View style={{ flex: 1 }}>
        {session.status !== "initial" && (
          <View
            style={{ flex: 1, opacity: privateVisible ? 1 : 0 }}
            pointerEvents={privateVisible ? "auto" : "none"}
            aria-hidden={!privateVisible}
            {...(Platform.OS === "web" ? { inert: !privateVisible } : {})}
          >
            <PinSession
              value={session.status === "open" ? session.verifier : null}
            >
              {children}
            </PinSession>
          </View>
        )}
        {session.status !== "open" && state !== "background" && (
          <View
            className="absolute inset-0 bg-canvas"
            aria-hidden={!foreground}
            pointerEvents={foreground ? "auto" : "none"}
            {...(Platform.OS === "web" ? { inert: !foreground } : {})}
          >
            <OnboardingSession
              key={authGeneration}
              onUnlocked={(verifier) =>
                setSession({ status: "open", verifier })
              }
            />
          </View>
        )}
        {!foreground && (
          <View
            className="absolute inset-0 bg-canvas"
            accessibilityViewIsModal
          />
        )}
      </View>
    </PrivateContentVisible>
  );
}
