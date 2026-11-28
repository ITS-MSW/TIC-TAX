import { useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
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
import { TransactionActions } from "@/src/components/home/transactions/TransactionActions";
import { LatestTransactions } from "@/src/components/home/transactions/LatestTransactions";
import { CapitalSettings } from "@/src/components/home/CapitalSettings";
import { Button } from "@/src/components/ui/Button";
import { Typography } from "@/src/components/ui/Typography";

export default function HomeScreen() {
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
      <View pointerEvents="none" aria-hidden style={StyleSheet.absoluteFill}>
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
                stopOpacity={theme === "dark" ? 0.4 : 0.17}
              />
              <Stop
                offset="0.48"
                stopColor={secondary?.toString()}
                stopOpacity={theme === "dark" ? 1 : 0.09}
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
      </View>
      <SafeAreaView edges={["top", "left", "right"]} style={{ flex: 1 }}>
        <LatestTransactions
          transactions={data.transactions}
          ready={scenario !== "Loading" && scenario !== "Error"}
          header={
            <>
              <View className="flex-row justify-end px-page">
                <Button
                  secondary
                  isIconOnly
                  icon={GearSixIcon}
                  accessibilityLabel="Settings"
                  onPress={() => setSettings(true)}
                />
              </View>
              <View className="pt-12">
                {data.dailyCapitalCents.length ? (
                  <CapitalChart dailyCapitalCents={data.dailyCapitalCents} />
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
            </>
          }
        />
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
