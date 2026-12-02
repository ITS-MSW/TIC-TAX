import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentRef,
  type ReactNode,
  type RefObject,
} from "react";
import {
  Keyboard,
  Modal,
  Pressable,
  ScrollView,
  View,
  type ViewStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useCSSVariable } from "uniwind";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
} from "react-native-reanimated";
import { useOverlayMotion } from "./useOverlayMotion";

export const popoverDuration = 140;

export function Popover({
  anchor,
  visible,
  label,
  estimatedHeight,
  minWidth = 0,
  role,
  onClose,
  children,
}: {
  anchor: RefObject<ComponentRef<typeof View> | null>;
  visible: boolean;
  label: string;
  estimatedHeight: number;
  minWidth?: number;
  role?: "radiogroup" | "menu";
  onClose: () => void;
  children: ReactNode;
}) {
  const bounds = useRef<ComponentRef<typeof View>>(null);
  const [position, setPosition] = useState<ViewStyle>();
  const { mounted, progress } = useOverlayMotion(
    visible,
    popoverDuration,
    !!position,
  );
  const reduced = useReducedMotion();
  const direction = position?.bottom === undefined ? -1 : 1;
  const motion = useAnimatedStyle(() => ({
    opacity: progress.get(),
    transform: [
      { translateY: reduced ? 0 : direction * 6 * (1 - progress.get()) },
    ],
  }));
  const gap = useCSSVariable("--spacing-gap");
  const spacing = parseFloat(String(gap)) || 0;

  const place = useCallback(() => {
    bounds.current?.measureInWindow((originX, originY, width, height) => {
      anchor.current?.measureInWindow((x, y, triggerWidth, triggerHeight) => {
        const top = y - originY;
        const below = top + triggerHeight + spacing;
        const above = top - spacing;
        const openAbove = height - below < Math.min(estimatedHeight, above);
        const menuWidth = Math.min(width, Math.max(minWidth, triggerWidth));
        setPosition({
          left: Math.max(0, Math.min(x - originX, width - menuWidth)),
          width: menuWidth,
          ...(openAbove ? { bottom: height - above } : { top: below }),
          maxHeight: Math.max(0, openAbove ? above : height - below),
        });
      });
    });
  }, [anchor, estimatedHeight, minWidth, spacing]);

  useEffect(() => {
    if (!mounted) return;
    const subscription = Keyboard.addListener("keyboardDidHide", place);
    return () => subscription.remove();
  }, [mounted, place]);

  if (!mounted) {
    if (position) setPosition(undefined);
    return null;
  }
  return (
    <Modal
      transparent
      visible
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <Pressable
        accessible={false}
        tabIndex={-1}
        onPress={onClose}
        className="absolute inset-0"
      />
      <SafeAreaView style={{ flex: 1 }} pointerEvents="box-none">
        <View
          ref={bounds}
          collapsable={false}
          onLayout={place}
          className="flex-1"
          pointerEvents="box-none"
        >
          {position && (
            <Animated.View
              pointerEvents={visible ? "auto" : "none"}
              accessibilityViewIsModal
              onAccessibilityEscape={onClose}
              style={[position, motion, { position: "absolute" }]}
            >
              <ScrollView
                accessibilityRole={role}
                accessibilityLabel={label}
                keyboardShouldPersistTaps="handled"
                bounces={false}
                className="rounded-inner bg-canvas"
                contentContainerClassName="overflow-hidden rounded-inner bg-text/10"
              >
                {children}
              </ScrollView>
            </Animated.View>
          )}
        </View>
      </SafeAreaView>
    </Modal>
  );
}
