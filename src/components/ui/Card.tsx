import { View, type ViewProps } from "react-native";

export function Card(props: Pick<ViewProps, "children">) {
  return (
    <View
      className="gap-gap rounded-outer bg-surface p-4"
      {...props}
    />
  );
}
