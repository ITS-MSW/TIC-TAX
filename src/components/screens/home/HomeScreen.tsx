import { type ComponentRef, useRef, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import { BlurTargetView } from "expo-blur";
import { GearSixIcon } from "phosphor-react-native/src/icons/GearSix";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Defs, RadialGradient, Rect, Stop } from "react-native-svg";
import { useCSSVariable, useUniwind } from "uniwind";
import { CapitalChart } from "@/src/components/base/charts/CapitalChart";
import {
  canEditCapital,
  mirageEnabled,
  useCapital,
} from "@/src/components/data/capital";
import { MirageControl } from "@/src/components/dev/MirageControl";
import { TransactionActions } from "@/src/components/screens/home/transactions/TransactionActions";
import { LatestTransactions } from "@/src/components/screens/home/transactions/LatestTransactions";
import { CapitalSettings } from "@/src/components/screens/home/CapitalSettings";
import { Button } from "@/src/components/ui/Button";
import { Typography } from "@/src/components/ui/Typography";

export default function HomeScreen() {
  const background = useRef<ComponentRef<typeof View>>(null);
  const { height } = useWindowDimensions();
  const compact = height < 800;
  const [settings, setSettings] = useState(false);
  const { data, scenario } = useCapital();
  const { theme } = useUniwind();
  const [secondary, primary, ink] = useCSSVariable([
    "--color-secondary",
    "--color-primary",
    "--color-text",
  ]);
  return (
    <View className="flex-1 bg-canvas">
      <BlurTargetView
        ref={background}
        pointerEvents="none"
        aria-hidden
        style={StyleSheet.absoluteFill}
      >
        <Svg width="100%" height="100%">
          <Defs>
            <RadialGradient
              id="capitalGlow"
              cx="15%"
              cy="0%"
              rx="115%"
              ry="64%"
            >
              <Stop
                offset="0"
                stopColor={primary?.toString()}
                stopOpacity={theme === "dark" ? 0.4 : 0.66}
              />
              <Stop
                offset="0.48"
                stopColor={(theme === "dark" ? secondary : primary)?.toString()}
                stopOpacity={theme === "dark" ? 1 : 0.26}
              />
              <Stop
                offset="1"
                stopColor={secondary?.toString()}
                stopOpacity={0}
              />
            </RadialGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#capitalGlow)" />
        </Svg>
      </BlurTargetView>
      <SafeAreaView edges={["top", "left", "right"]} style={{ flex: 1 }}>
        <View className="flex-1 gap-gap py-gap">
          <View className="flex-row justify-end px-page">
            <Button
              secondary
              isIconOnly
              icon={GearSixIcon}
              accessibilityLabel="Settings"
              onPress={() => setSettings(true)}
            />
          </View>
          <View className={compact ? "" : "pt-6"}>
            {data.dailyCapitalCents.length ? (
              <CapitalChart
                chartHeight={compact ? 52 : 108}
                dailyCapitalCents={data.dailyCapitalCents}
              />
            ) : (
              <View className="items-center gap-gap px-page">
                <Typography variant="caption">Total capital</Typography>
                {scenario === "Loading" ? (
                  <ActivityIndicator
                    accessibilityLabel="Loading balance"
                    color={ink?.toString()}
                  />
                ) : (
                  <Typography>
                    {scenario === "Error"
                      ? "Couldn’t load your balance."
                      : "No balance yet"}
                  </Typography>
                )}
              </View>
            )}
          </View>
          <TransactionActions
            presets={data.presets}
            enabled={canEditCapital(scenario)}
          />
          {scenario !== "Loading" && scenario !== "Error" && (
            <LatestTransactions
              background={background}
              transactions={data.transactions}
            />
          )}
        </View>
      </SafeAreaView>
      <CapitalSettings
        visible={settings}
        balance={data.dailyCapitalCents.at(-1)}
        editable={canEditCapital(scenario)}
        onClose={() => setSettings(false)}
      />
      {mirageEnabled && <MirageControl scenario={scenario} />}
    </View>
  );
}
