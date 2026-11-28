import { useId, type PropsWithChildren } from "react";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Defs, RadialGradient, Rect, Stop } from "react-native-svg";
import { useCSSVariable, useUniwind } from "uniwind";

export function LedgerPage({ children }: PropsWithChildren) {
  const glow = useId().replace(/:/g, "");
  const { theme } = useUniwind();
  const [secondary, primary] = useCSSVariable([
    "--color-secondary",
    "--color-primary",
  ]);
  return (
    <View className="flex-1 bg-canvas">
      <View pointerEvents="none" aria-hidden style={StyleSheet.absoluteFill}>
        <Svg width="100%" height="100%">
          <Defs>
            <RadialGradient id={glow} cx="15%" cy="0%" rx="115%" ry="64%">
              <Stop
                offset="0"
                stopColor={primary?.toString()}
                stopOpacity={theme === "dark" ? 0.4 : 0.66}
              />
              <Stop
                offset="0.48"
                stopColor={(theme === "dark" ? secondary : primary)?.toString()}
                stopOpacity={theme === "dark" ? 1 : 0.26}
              />
              <Stop
                offset="1"
                stopColor={secondary?.toString()}
                stopOpacity={0}
              />
            </RadialGradient>
          </Defs>
          <Rect width="100%" height="100%" fill={`url(#${glow})`} />
        </Svg>
      </View>
      <SafeAreaView edges={["top", "left", "right"]} style={{ flex: 1 }}>
        {children}
      </SafeAreaView>
    </View>
  );
}
