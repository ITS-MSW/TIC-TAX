import { memo, type PropsWithChildren, type ReactNode } from "react";
import { View } from "react-native";
import { BottomSheetScrollView } from "@gorhom/bottom-sheet";
import { SafeAreaView } from "react-native-safe-area-context";
import { XIcon } from "phosphor-react-native/src/icons/X";
import { useResolveClassNames } from "uniwind";
import { Button } from "./Button";
import { Typography } from "./Typography";

type Props = PropsWithChildren<{
  title: string;
  visible: boolean;
  scrollable: boolean;
  footer?: ReactNode;
  onClose: () => void;
}>;

export const SheetBody = memo(
  function SheetBody({ title, scrollable, children, footer, onClose }: Props) {
    const contentStyle = useResolveClassNames("gap-gap px-page pt-gap pb-page");
    return (
      <SafeAreaView style={{ flex: 1 }} edges={["bottom", "left", "right"]}>
        <View className="flex-row items-center justify-between gap-gap px-page">
          <View className="flex-1">
            <Typography variant="heading">{title}</Typography>
          </View>
          <Button
            secondary
            isIconOnly
            icon={XIcon}
            accessibilityLabel="Close"
            onPress={onClose}
          />
        </View>
        {scrollable ? (
          <BottomSheetScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={contentStyle}
          >
            {children}
          </BottomSheetScrollView>
        ) : (
          children
        )}
        {footer && (
          <View className="shrink-0 gap-gap px-page pt-gap pb-page">
            {footer}
          </View>
        )}
      </SafeAreaView>
    );
  },
  // Keep the outgoing title, actions and body together throughout dismissal.
  (_, next) => !next.visible,
);
