import { useEffect, type PropsWithChildren } from "react";
import { View, useWindowDimensions } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { FrontPortrait } from "@/src/assets/stillia/FrontPortrait";
import { Typography } from "@/src/components/ui/Typography";

const titles = {
  create: "Choose a six-digit PIN",
  confirm: "Confirm your PIN",
  unlock: "Enter your PIN",
  balance: "Your initial balance",
};

export function OnboardingForm({
  step,
  privateEntry,
  children,
}: PropsWithChildren<{ step: keyof typeof titles; privateEntry: boolean }>) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const diameter = Math.min(180, Math.max(116, height * 0.22));
  const reduced = useReducedMotion();
  const blink = useSharedValue(0);
  useEffect(() => {
    blink.set(
      reduced
        ? Number(privateEntry)
        : withTiming(Number(privateEntry), { duration: 150 }),
    );
  }, [privateEntry, reduced, blink]);
  return (
    <KeyboardAwareScrollView
      enabled={step === "balance"}
      keyboardShouldPersistTaps="handled"
      style={{ flex: 1, backgroundColor: "#e8dcf2" }}
      contentContainerStyle={{
        flexGrow: 1,
        alignItems: "center",
        paddingTop: Math.max(insets.top + 8, Math.min(64, height * 0.07)),
        paddingHorizontal: Math.max(24, insets.left, insets.right),
        paddingBottom: Math.max(20, insets.bottom),
      }}
    >
      <StatusBar style="dark" />
      <View
        style={{
          width: diameter,
          height: diameter,
          borderRadius: diameter / 2,
          overflow: "hidden",
          backgroundColor: "#d9c5e8",
        }}
      >
        <FrontPortrait
          mood="Happy"
          blink={blink}
          poster={{
            width: diameter,
            height: diameter,
            lifted: true,
            circle: true,
          }}
        />
      </View>
      <View style={{ width: "100%", maxWidth: 338, gap: 8, marginTop: 24 }}>
        <Typography
          variant="heading"
          accessibilityLiveRegion="polite"
          style={{
            color: "#392548",
            textAlign: "center",
            fontSize: 22,
            fontWeight: "700",
            letterSpacing: 0.3,
          }}
        >
          {titles[step]}
        </Typography>
      </View>
      <View
        style={{
          width: "100%",
          maxWidth: 338,
          paddingTop: step === "balance" ? 20 : 8,
          flexGrow: step === "balance" ? 0 : 1,
        }}
      >
        {children}
      </View>
    </KeyboardAwareScrollView>
  );
}
