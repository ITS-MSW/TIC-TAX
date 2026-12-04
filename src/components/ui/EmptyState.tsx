import type { Icon as PhosphorIcon } from "phosphor-react-native";
import { View } from "react-native";
import { Icon } from "./Icon";
import { Typography } from "./Typography";

export function EmptyState({
  glyph,
  message,
}: {
  glyph: PhosphorIcon;
  message: string;
}) {
  return (
    <View
      accessible
      accessibilityLabel={message}
      className="items-center justify-center gap-gap px-page py-8"
    >
      <Icon glyph={glyph} size={32} aria-hidden />
      <Typography variant="caption" style={{ textAlign: "center" }}>
        {message}
      </Typography>
    </View>
  );
}
