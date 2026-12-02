import { FlatList, View, type FlatListProps } from "react-native";

function Gap() {
  return <View className="w-gap" />;
}

export function Carousel<T>(
  props: Pick<
    FlatListProps<T>,
    | "data"
    | "keyExtractor"
    | "renderItem"
    | "accessibilityLabel"
    | "accessibilityRole"
    | "extraData"
  >,
) {
  return (
    <FlatList
      {...props}
      horizontal
      showsHorizontalScrollIndicator={false}
      className="grow-0"
      initialNumToRender={8}
      windowSize={3}
      keyboardShouldPersistTaps="handled"
      directionalLockEnabled
      ItemSeparatorComponent={Gap}
    />
  );
}
