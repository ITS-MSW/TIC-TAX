import type { ReactNode } from "react";
import { View } from "react-native";
import { Typography } from "./Typography";

export function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <View className="gap-gap">
      <Typography variant="label" aria-hidden>
        {label}
      </Typography>
      {children}
    </View>
  );
}
