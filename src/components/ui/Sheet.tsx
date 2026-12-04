import { useEffect, useRef, useState, type ReactNode } from "react";
import BottomSheet, {
  BottomSheetBackdrop,
  type BottomSheetBackdropProps,
  type BottomSheetBackgroundProps,
} from "@gorhom/bottom-sheet";
import { Keyboard, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useResolveClassNames } from "uniwind";
import { Frost } from "./Frost";
import { Overlay } from "./Overlay";
import { SheetBody } from "./SheetBody";

const heights = {
  compact: ["44%"],
  regular: ["64%"],
  large: ["82%"],
};

function Backdrop(props: BottomSheetBackdropProps) {
  const style = useResolveClassNames("bg-backdrop");
  return (
    <BottomSheetBackdrop
      {...props}
      style={[props.style, style]}
      appearsOnIndex={0}
      disappearsOnIndex={-1}
      opacity={1}
      accessible={false}
    />
  );
}

function Background({ style }: BottomSheetBackgroundProps) {
  return (
    <View
      pointerEvents="none"
      style={style}
      className="overflow-hidden rounded-t-outer"
    >
      <Frost />
    </View>
  );
}

type Props = {
  title: string;
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
  scrollable?: boolean;
  footer?: ReactNode;
  size?: keyof typeof heights;
};

export function Sheet({
  title,
  visible,
  onClose,
  children,
  scrollable = true,
  footer,
  size = "regular",
}: Props) {
  const sheet = useRef<BottomSheet>(null);
  const [mounted, setMounted] = useState(visible);
  const insets = useSafeAreaInsets();
  const indicator = useResolveClassNames("bg-text/30");
  useEffect(() => {
    if (visible) sheet.current?.snapToIndex(0);
    else sheet.current?.close();
  }, [visible]);
  if (visible && !mounted) setMounted(true);
  if (!mounted) return null;

  function requestClose() {
    Keyboard.dismiss();
    onClose();
  }

  return (
    <Overlay label={title} onClose={requestClose}>
      <BottomSheet
        ref={sheet}
        index={0}
        snapPoints={heights[size]}
        topInset={insets.top}
        enableDynamicSizing={false}
        enablePanDownToClose
        enableOverDrag={false}
        enableBlurKeyboardOnGesture
        keyboardBlurBehavior="restore"
        android_keyboardInputMode="adjustResize"
        accessible={false}
        handleIndicatorStyle={indicator}
        backgroundComponent={Background}
        backdropComponent={Backdrop}
        onChange={(index) => {
          if (index === 0 && !visible) sheet.current?.close();
        }}
        onClose={() => {
          if (visible) requestClose();
          setMounted(false);
        }}
      >
        <SheetBody
          title={title}
          visible={visible}
          scrollable={scrollable}
          footer={footer}
          onClose={requestClose}
        >
          {children}
        </SheetBody>
      </BottomSheet>
    </Overlay>
  );
}
