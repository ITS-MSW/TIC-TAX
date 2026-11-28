import {
  GlassView,
  isGlassEffectAPIAvailable,
  isLiquidGlassAvailable,
} from "expo-glass-effect";
import { StyleSheet, View } from "react-native";
import { useResolveClassNames, useUniwind } from "uniwind";

export function Frost({ topOnly = false }: { topOnly?: boolean }) {
  const { theme } = useUniwind();
  const corners = useResolveClassNames(
    topOnly ? "rounded-t-outer" : "rounded-outer",
  );
  if (isGlassEffectAPIAvailable() && isLiquidGlassAvailable()) {
    return (
      <GlassView
        pointerEvents="none"
        aria-hidden
        colorScheme={theme}
        glassEffectStyle="regular"
        style={[StyleSheet.absoluteFill, corners]}
      />
    );
  }
  return (
    <View
      pointerEvents="none"
      aria-hidden
      className="absolute inset-0 bg-surface web:bg-surface/85 web:backdrop-blur-md"
      style={corners}
    />
  );
}
