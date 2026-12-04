import { Portal, PortalHost, PortalProvider } from "@gorhom/portal";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useEffectEvent,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentRef,
  type PropsWithChildren,
} from "react";
import { BackHandler, Platform, StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { PrivateContentVisible } from "../screens/onboarding/AppGate";
import { SheetBlurTarget } from "./Frost";

const Register = createContext<(id: string) => () => void>(() => () => {});
const Top = createContext<string | undefined>(undefined);

export function OverlayRoot({ children }: PropsWithChildren) {
  const [layers, setLayers] = useState<string[]>([]);
  const register = useCallback((id: string) => {
    setLayers((previous) => [...previous, id]);
    return () =>
      setLayers((previous) => previous.filter((layer) => layer !== id));
  }, []);
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <PortalProvider shouldAddRootHost={false}>
        <Register value={register}>
          <Top value={layers.at(-1)}>
            <SheetBlurTarget overlay={<PortalHost name="root" />}>
              <View
                style={{ flex: 1 }}
                aria-hidden={layers.length > 0}
                {...(Platform.OS === "web" ? { inert: layers.length > 0 } : {})}
              >
                {children}
              </View>
            </SheetBlurTarget>
          </Top>
        </Register>
      </PortalProvider>
    </GestureHandlerRootView>
  );
}

export function Overlay({
  children,
  onClose,
  label,
}: PropsWithChildren<{ onClose: () => void; label: string }>) {
  return (
    <Portal>
      <Layer onClose={onClose} label={label}>
        {children}
      </Layer>
    </Portal>
  );
}

function Layer({
  children,
  onClose,
  label,
}: PropsWithChildren<{ onClose: () => void; label: string }>) {
  const id = useId();
  const register = useContext(Register);
  const foreground = useContext(PrivateContentVisible);
  const top = useContext(Top) === id && foreground;
  const container = useRef<ComponentRef<typeof View>>(null);
  const close = useEffectEvent(onClose);
  useLayoutEffect(() => {
    const trigger = Platform.OS === "web" ? document.activeElement : null;
    const unregister = register(id);
    return () => {
      unregister();
      if (Platform.OS === "web" && trigger instanceof HTMLElement) {
        requestAnimationFrame(() => {
          if (trigger.isConnected && !trigger.closest("[inert]")) trigger.focus();
        });
      }
    };
  }, [id, register]);
  useEffect(() => {
    if (!top) return;
    if (Platform.OS === "web") {
      const el = container.current as unknown as HTMLElement | null;
      if (!el?.contains(document.activeElement)) el?.focus();
      const escape = (event: KeyboardEvent) => {
        if (event.key !== "Escape" || !el?.getClientRects().length) return;
        event.preventDefault();
        close();
      };
      document.addEventListener("keydown", escape);
      return () => document.removeEventListener("keydown", escape);
    }
    const back = BackHandler.addEventListener("hardwareBackPress", () => {
      close();
      return true;
    });
    return () => back.remove();
  }, [top]);
  return (
    <View
      ref={container}
      style={StyleSheet.absoluteFill}
      accessibilityViewIsModal={top}
      accessibilityLabel={label}
      aria-hidden={!top}
      onAccessibilityEscape={top ? onClose : undefined}
      {...(Platform.OS === "web"
        ? {
            role: "dialog" as const,
            "aria-modal": true,
            inert: !top,
            tabIndex: -1 as const,
          }
        : {})}
    >
      {children}
    </View>
  );
}
