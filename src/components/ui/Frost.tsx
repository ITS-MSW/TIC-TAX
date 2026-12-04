import {
  type ComponentRef,
  createContext,
  useContext,
  useRef,
  type PropsWithChildren,
  type ReactNode,
} from "react";
import { BlurTargetView, BlurView, type BlurViewProps } from "expo-blur";
import { Platform, StyleSheet, View } from "react-native";
import { useUniwind } from "uniwind";

const SheetTarget = createContext<BlurViewProps["blurTarget"]>(undefined);

export function SheetBlurTarget({ children, overlay }: PropsWithChildren<{ overlay: ReactNode }>) {
  const target = useRef<ComponentRef<typeof View>>(null);
  if (Platform.OS !== "android") return <>{children}{overlay}</>;
  return (
    <SheetTarget.Provider value={target}>
      <BlurTargetView ref={target} style={{ flex: 1 }}>
        {children}
      </BlurTargetView>
      {overlay}
    </SheetTarget.Provider>
  );
}

export function Frost() {
  const scene = useContext(SheetTarget);
  const { theme } = useUniwind();
  return (
    <BlurView
      pointerEvents="none"
      aria-hidden
      blurTarget={scene}
      blurMethod="dimezisBlurView"
      intensity={85}
      tint={theme === "dark" ? "systemChromeMaterialDark" : "systemThinMaterialLight"}
      style={StyleSheet.absoluteFill}
    >
      <View className="flex-1 bg-surface" style={{ opacity: 0.72 }} />
    </BlurView>
  );
}
