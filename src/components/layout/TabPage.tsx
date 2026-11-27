import { Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export function TabPage({ title }: { title: string }) {
  return (
    <SafeAreaView edges={["top", "left", "right"]} style={{ flex: 1, backgroundColor: "#06000A" }}>
      <Text accessibilityRole="header" className="px-5 py-4 text-3xl font-semibold text-white">
        {title}
      </Text>
    </SafeAreaView>
  );
}
