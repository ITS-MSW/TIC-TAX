import {
  type ComponentRef,
  createContext,
  useContext,
  useId,
  useRef,
  type PropsWithChildren,
} from "react";
import { BlurTargetView, BlurView, type BlurViewProps } from "expo-blur";
import { Platform, StyleSheet, View } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { useCSSVariable, useUniwind } from "uniwind";

const SheetTarget = createContext<BlurViewProps["blurTarget"]>(undefined);

export function SheetBlurTarget({ children }: PropsWithChildren) {
  const target = useRef<ComponentRef<typeof View>>(null);
  if (Platform.OS !== "android") return children;
  return (
    <SheetTarget.Provider value={target}>
      <BlurTargetView ref={target} style={{ flex: 1 }}>
        {children}
      </BlurTargetView>
    </SheetTarget.Provider>
  );
}

export function Frost({ target }: { target?: BlurViewProps["blurTarget"] }) {
  const lightId = useId();
  const scene = useContext(SheetTarget);
  const { theme } = useUniwind();
  const [violet, highlight] = useCSSVariable([
    "--color-primary",
    theme === "dark" ? "--color-text" : "--color-canvas",
  ]);
  return (
    <BlurView
      pointerEvents="none"
      aria-hidden
      blurTarget={target ?? scene}
      blurMethod="dimezisBlurView"
      intensity={85}
      tint={theme === "dark" ? "systemMaterialDark" : "systemMaterialLight"}
      style={StyleSheet.absoluteFill}
    >
      <Svg width="100%" height="100%" aria-hidden>
        <Defs>
          <LinearGradient id={lightId} x1="0%" y1="100%" x2="100%" y2="0%">
            <Stop
              offset="0"
              stopColor={violet?.toString()}
              stopOpacity={0.055}
            />
            <Stop
              offset="0.48"
              stopColor={highlight?.toString()}
              stopOpacity={0.025}
            />
            <Stop
              offset="1"
              stopColor={highlight?.toString()}
              stopOpacity={0.17}
            />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${lightId})`} />
      </Svg>
    </BlurView>
  );
}
