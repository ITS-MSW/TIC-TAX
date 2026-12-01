import { Redirect, router, useIsFocused } from "expo-router";
import { useEffect, useState } from "react";
import { View } from "react-native";
import { ArrowLeftIcon } from "phosphor-react-native/src/icons/ArrowLeft";
import { EyeIcon } from "phosphor-react-native/src/icons/Eye";
import {
  cancelAnimation,
  Easing,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { Stillia } from "@/src/components/base/mascot/Stillia";
import { LedgerPage } from "@/src/components/layout/LedgerPage";
import { Button } from "@/src/components/ui/Button";
import { Typography } from "@/src/components/ui/Typography";

export default function StilliaPage() {
  const [width, setWidth] = useState(0);
  const blink = useSharedValue(0);
  const reduced = useReducedMotion();
  const focused = useIsFocused();
  useEffect(
    () => () => {
      cancelAnimation(blink);
      blink.set(0);
    },
    [blink, focused],
  );
  if (!__DEV__) return <Redirect href="/" />;
  return (
    <LedgerPage>
      <View className="flex-row items-center gap-gap px-page py-gap">
        <Button
          pill
          secondary
          isIconOnly
          icon={ArrowLeftIcon}
          accessibilityLabel="Back to components"
          onPress={() => router.dismissTo("/dev")}
        />
        <View className="flex-1">
          <Typography variant="pageHeading">Stillia</Typography>
        </View>
        <Button
          pill
          secondary
          isIconOnly
          icon={EyeIcon}
          accessibilityLabel="Blink"
          disabled={reduced}
          onPress={() => {
            blink.set(
              withSequence(
                withTiming(1, {
                  duration: 100,
                  easing: Easing.in(Easing.quad),
                }),
                withTiming(0, {
                  duration: 180,
                  easing: Easing.out(Easing.quad),
                }),
              ),
            );
          }}
        />
      </View>
      <View
        className="flex-1 items-center justify-center mx-page my-gap"
        onLayout={({ nativeEvent: { layout } }) =>
          setWidth(Math.min(layout.width, (layout.height * 1122) / 1402, 520))
        }
      >
        {width > 0 && (
          <View
            className="overflow-hidden rounded-outer bg-primary"
            style={{ width, aspectRatio: 1122 / 1402 }}
          >
            <Stillia blink={blink} />
          </View>
        )}
      </View>
    </LedgerPage>
  );
}
