import type { ReactNode } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Typography } from "./Typography";

type Props = {
  title: string;
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
};

export function Sheet({ title, visible, onClose, children }: Props) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        className="flex-1 justify-end bg-backdrop"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <Pressable
          className="absolute inset-0"
          accessible={false}
          onPress={onClose}
        />
        <View
          accessibilityViewIsModal
          onAccessibilityEscape={onClose}
          className="max-h-[85%] rounded-t-outer bg-surface"
        >
          <SafeAreaView
            edges={["bottom", "left", "right"]}
            style={{ flexShrink: 1 }}
          >
            <ScrollView
              keyboardShouldPersistTaps="handled"
              contentContainerClassName="gap-gap p-page"
            >
              <Typography variant="heading">{title}</Typography>
              {children}
            </ScrollView>
          </SafeAreaView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
