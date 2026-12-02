import {
  useCallback,
  useState,
  useSyncExternalStore,
  type PropsWithChildren,
} from "react";
import { AppState, Modal, Platform, View } from "react-native";
import { mirageEnabled } from "@/src/components/data/capital";
import { OnboardingSession } from "./OnboardingSession";

export function AppGate({ children }: PropsWithChildren) {
  return mirageEnabled ? children : <RealGate>{children}</RealGate>;
}

function RealGate({ children }: PropsWithChildren) {
  const [generation, setGeneration] = useState(0);
  const [obscured, setObscured] = useState(false);
  const subscribe = useCallback((notify: () => void) => {
    const change = AppState.addEventListener("change", (value) => {
      if (value === "background") setGeneration((id) => id + 1);
      notify();
    });
    const blur =
      Platform.OS === "android" &&
      AppState.addEventListener("blur", () => setObscured(true));
    const focus =
      Platform.OS === "android" &&
      AppState.addEventListener("focus", () => setObscured(false));
    return () => {
      change.remove();
      if (blur) blur.remove();
      if (focus) focus.remove();
    };
  }, []);
  const state = useSyncExternalStore(
    subscribe,
    () => AppState.currentState,
    () => null,
  );
  if (state !== "active" && state !== "inactive")
    return <View className="flex-1 bg-canvas" />;
  return (
    <>
      <OnboardingSession key={generation}>{children}</OnboardingSession>
      {obscured && (
        <View className="absolute inset-0 bg-canvas" />
      )}
      {state === "inactive" && (
        <Modal
          transparent={false}
          animationType="none"
          onRequestClose={() => {}}
        >
          <View className="flex-1 bg-canvas" />
        </Modal>
      )}
    </>
  );
}
