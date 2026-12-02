import type { ReactNode } from "react";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Typography } from "@/src/components/ui/Typography";

export function TabPage({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <View className="flex-1 bg-canvas">
      <SafeAreaView edges={["top", "left", "right"]}>
        <View className="gap-gap p-page">
          <Typography variant="title">{title}</Typography>
          {children}
        </View>
      </SafeAreaView>
    </View>
  );
}
