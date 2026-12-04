import "@/src/global.css";
import { useEffect, useLayoutEffect } from "react";
import { startSubscriptionClock } from "@/src/components/data/capital";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { Stack } from "expo-router";
import { useCSSVariable, useUniwind } from "uniwind";
import { OverlayRoot } from "@/src/components/ui/Overlay";
import { TypographyProvider } from "@/src/components/ui/Typography";
import { CurrencyProvider } from "@/src/components/data/currency";
import { AppGate } from "@/src/components/screens/onboarding/AppGate";
import { StatusBar } from "expo-status-bar";
import { restoreAppearance } from "@/src/components/data/appearance";

export const unstable_settings = { anchor: "(tabs)" };

export default function RootLayout() {
  useEffect(startSubscriptionClock, []);
  useLayoutEffect(() => { restoreAppearance(); }, []);
  const canvas = useCSSVariable("--color-canvas");
  const { theme } = useUniwind();
  return (
    <KeyboardProvider>
      <TypographyProvider>
        <CurrencyProvider>
          <AppGate>
            <OverlayRoot>
              <Stack
                screenOptions={{
                  headerShown: false,
                  contentStyle: { backgroundColor: canvas?.toString() },
                }}
              >
                <Stack.Screen name="(tabs)" />
                <Stack.Protected guard={__DEV__}>
                  <Stack.Screen name="dev" />
                  <Stack.Screen name="stillia" />
                </Stack.Protected>
              </Stack>
            </OverlayRoot>
          </AppGate>
          <StatusBar style={theme === "dark" ? "light" : "dark"} />
        </CurrencyProvider>
      </TypographyProvider>
    </KeyboardProvider>
  );
}
