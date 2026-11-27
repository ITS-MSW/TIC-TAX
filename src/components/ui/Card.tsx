import { View, type ViewProps } from "react-native";

export function Card(props: Pick<ViewProps, "children">) {
  return (
    <View
      className="gap-3 rounded-panel border border-edge bg-surface p-4"
      {...props}
    />
  );
}
