import "@/src/global.css";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

export const unstable_settings = { anchor: "(tabs)" };

export default function RootLayout() {
  return (
    <>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: "#06000A" } }}>
        <Stack.Screen name="(tabs)" />
      </Stack>
      <StatusBar style="light" />
    </>
  );
}
