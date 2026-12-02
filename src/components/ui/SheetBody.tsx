import { memo, type PropsWithChildren, type ReactNode } from "react";
import { ScrollView, View } from "react-native";

type Props = PropsWithChildren<{
  visible: boolean;
  scrollable: boolean;
  footer?: ReactNode;
}>;

export const SheetBody = memo(
  function SheetBody({ scrollable, children, footer }: Props) {
    return (
      <>
        {scrollable ? (
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerClassName="gap-gap px-page pt-gap pb-page"
          >
            {children}
          </ScrollView>
        ) : (
          children
        )}
        {footer && (
          <View className="shrink-0 gap-gap px-page pt-gap pb-page">
            {footer}
          </View>
        )}
      </>
    );
  },
  (_, next) => !next.visible,
);
