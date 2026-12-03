import "@/src/global.css";
import { useEffect } from "react";
import { startSubscriptionClock } from "@/src/components/data/capital";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { Stack } from "expo-router";
import { useCSSVariable } from "uniwind";
import { SheetBlurTarget } from "@/src/components/ui/Frost";
import { TypographyProvider } from "@/src/components/ui/Typography";
import { CurrencyProvider } from "@/src/components/data/currency";
import { AppGate } from "@/src/components/screens/onboarding/AppGate";
import { StatusBar } from "expo-status-bar";

export const unstable_settings = { anchor: "(tabs)" };

export default function RootLayout() {
  useEffect(startSubscriptionClock, []);
  const canvas = useCSSVariable("--color-canvas");
  return (
    <KeyboardProvider>
      <TypographyProvider>
        <CurrencyProvider>
          <SheetBlurTarget>
            <AppGate>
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
            </AppGate>
            <StatusBar style="auto" />
          </SheetBlurTarget>
        </CurrencyProvider>
      </TypographyProvider>
    </KeyboardProvider>
  );
}
