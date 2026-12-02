import { Stack } from "expo-router";

export const unstable_settings = { anchor: "runway" };

export default function RunwayLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
