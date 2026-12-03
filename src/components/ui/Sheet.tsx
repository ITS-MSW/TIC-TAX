import { useState, type ReactNode } from "react";
import {
  Modal,
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import {
  GestureDetector,
  GestureHandlerRootView,
  usePanGesture,
} from "react-native-gesture-handler";
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { SafeAreaView } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { XIcon } from "phosphor-react-native/src/icons/X";
import { Frost } from "./Frost";
import { Button } from "./Button";
import { SheetBody } from "./SheetBody";
import { Typography } from "./Typography";
import { useOverlayMotion } from "./useOverlayMotion";

type Props = {
  title: string;
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
  scrollable?: boolean;
  footer?: ReactNode;
  preferredHeight?: number;
};

export function Sheet({
  title,
  visible,
  onClose,
  children,
  scrollable = true,
  footer,
  preferredHeight,
}: Props) {
  const [height, setHeight] = useState(0);
  const { mounted, progress } = useOverlayMotion(visible, 240, height > 0);
  const start = useSharedValue(1);
  const pan = usePanGesture({
    enabled: visible && height > 0,
    activeOffsetY: 5,
    onActivate: () => {
      "worklet";
      cancelAnimation(progress);
      start.set(progress.get());
    },
    onUpdate: ({ translationY }) => {
      "worklet";
      progress.set(
        Math.max(0, Math.min(1, start.get() - translationY / height)),
      );
    },
    onDeactivate: ({ translationY, velocityY, canceled }) => {
      "worklet";
      if (
        !canceled &&
        (translationY > height * 0.3 || (translationY > 10 && velocityY > 800))
      ) {
        scheduleOnRN(onClose);
      } else {
        progress.set(
          withSpring(1, {
            stiffness: 380,
            damping: 36,
            velocity: -velocityY / height,
            overshootClamping: true,
          }),
        );
      }
    },
  });
  const backdrop = useAnimatedStyle(() => ({ opacity: progress.get() }));
  const panel = useAnimatedStyle(() => ({
    opacity: height ? 1 : 0,
    transform: [{ translateY: (1 - progress.get()) * height }],
  }));

  if (!mounted) return null;
  return (
    <Modal
      transparent
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <GestureHandlerRootView>
        <KeyboardAvoidingView
          style={{ flex: 1, justifyContent: "flex-end" }}
          behavior="padding"
        >
          <Animated.View style={[StyleSheet.absoluteFill, backdrop]}>
            <Pressable
              className="flex-1 bg-backdrop"
              accessible={false}
              tabIndex={-1}
              onPress={onClose}
            />
          </Animated.View>
          <Animated.View
            pointerEvents={visible ? "auto" : "none"}
            accessibilityViewIsModal
            onAccessibilityEscape={onClose}
            onLayout={(event) => setHeight(event.nativeEvent.layout.height)}
            style={[
              preferredHeight === undefined
                ? { maxHeight: "85%" }
                : { height: "85%", maxHeight: preferredHeight },
              panel,
            ]}
          >
            <View className={`${preferredHeight === undefined ? "shrink" : "flex-1"} overflow-hidden rounded-t-outer`}>
              <Frost />
              <SafeAreaView
                edges={["bottom", "left", "right"]}
                style={preferredHeight === undefined ? { flexShrink: 1 } : { flex: 1 }}
              >
                <GestureDetector gesture={pan} touchAction="none">
                  <View collapsable={false} className="gap-gap px-page pt-2">
                    <View className="h-1 w-9 self-center rounded-inner bg-text/30" />
                    <View className="flex-row items-center justify-between gap-gap">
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
                  </View>
                </GestureDetector>
                <SheetBody visible={visible} scrollable={scrollable} footer={footer}>
                  {children}
                </SheetBody>
              </SafeAreaView>
            </View>
          </Animated.View>
        </KeyboardAvoidingView>
      </GestureHandlerRootView>
    </Modal>
  );
}
