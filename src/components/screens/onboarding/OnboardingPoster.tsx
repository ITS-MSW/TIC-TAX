import { useState } from "react";
import { Pressable, ScrollView, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { CaretRightIcon } from "phosphor-react-native/src/icons/CaretRight";
import {
  FrontPortrait,
  stilliaShirt,
} from "@/src/assets/stillia/FrontPortrait";
import { Typography } from "@/src/components/ui/Typography";

const lilac = "#e8dcf2";
const lettering = "#fff5fa";
export function OnboardingPoster({ onNext }: { onNext: () => void }) {
  const viewport = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const width = Math.min(viewport.width, 540);
  const height = viewport.height * 0.66;
  const [lifted, setLifted] = useState(false);
  const artHeight = Math.max(100, height - insets.top);
  const portrait = (
    <FrontPortrait mood="Happy" poster={{ width, height: artHeight, lifted }} />
  );
  return (
    <View style={{ flex: 1, alignItems: "center", backgroundColor: lilac }}>
      <StatusBar style="dark" />
      <ScrollView
        bounces={false}
        keyboardShouldPersistTaps="handled"
        style={{ width, flex: 1 }}
        contentContainerStyle={{ flexGrow: 1 }}
      >
        <View style={{ paddingTop: insets.top, backgroundColor: lilac }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              lifted
                ? "Lower Stillia’s sunglasses"
                : "Lift Stillia’s sunglasses"
            }
            onPress={() => setLifted(!lifted)}
            style={{ height: artHeight }}
          >
            {portrait}
          </Pressable>
        </View>
        <View
          style={{
            flexGrow: 1,
            backgroundColor: stilliaShirt,
            alignItems: "center",
            justifyContent: "space-between",
            gap: 24,
            paddingTop: 18,
            paddingHorizontal: Math.max(20, insets.left, insets.right),
            paddingBottom: Math.max(22, insets.bottom + 8),
          }}
        >
          <View
            style={{
              width: "100%",
              maxWidth: 385,
              alignItems: "center",
              gap: 12,
            }}
          >
            <Typography
              variant="heading"
              accessibilityLiveRegion="polite"
              style={{
                color: lettering,
                textAlign: "center",
                fontSize: 25,
                fontWeight: "700",
                letterSpacing: 1.2,
                textTransform: "uppercase",
              }}
            >
              Welcome to TIC-TAX
            </Typography>
            <Typography
              style={{
                maxWidth: 300,
                textAlign: "center",
                fontSize: 17,
                lineHeight: 25,
                color: "#e6d4ec",
              }}
            >
              I’m Stillia. Track your spending and see how long your money will
              last.
            </Typography>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Next"
            accessibilityHint="Set up your PIN"
            onPress={onNext}
            style={({ pressed }) => ({
              width: 62,
              height: 62,
              borderRadius: 31,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: lilac,
              opacity: pressed ? 0.8 : 1,
            })}
          >
            <CaretRightIcon weight="bold" color={stilliaShirt} size={28} />
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}
