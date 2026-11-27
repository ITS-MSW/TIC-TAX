import "@/src/global.css";
import { Stack } from "expo-router";
import { useCSSVariable } from "uniwind";
import { StatusBar } from "expo-status-bar";

export const unstable_settings = { anchor: "(tabs)" };

export default function RootLayout() {
  const canvas = useCSSVariable("--color-canvas");
  return (
    <>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: canvas?.toString() },
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Protected guard={__DEV__}>
          <Stack.Screen name="dev" />
        </Stack.Protected>
      </Stack>
      <StatusBar style="light" />
    </>
  );
}
