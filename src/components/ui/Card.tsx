import { View, type ViewProps } from "react-native";

export function Card(props: Pick<ViewProps, "children">) {
  return (
    <View
      className="gap-gap rounded-outer border border-edge bg-surface p-4"
      {...props}
    />
  );
}
