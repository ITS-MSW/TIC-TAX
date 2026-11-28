import { useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import { EyeIcon } from "phosphor-react-native/src/icons/Eye";
import { EyeSlashIcon } from "phosphor-react-native/src/icons/EyeSlash";
import { useCurrency } from "@/src/components/data/currency";
import { RateAttribution } from "@/src/components/ui/RateAttribution";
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
  const { height } = useWindowDimensions();
  const compact = height < 800;
  const [hidden, setHidden] = useState(false);
  const currency = useCurrency();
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
      </View>
      <SafeAreaView edges={["top", "left", "right"]} style={{ flex: 1 }}>
        <View className="flex-1 gap-gap py-gap">
          <View className="flex-row justify-end gap-gap px-page">
            {mirageEnabled && <MirageControl scenario={scenario} />}
            <Button
              secondary
              label={currency.usdRate === null ? "MAD" : "$"}
              accessibilityLabel={
                currency.usdRate === null ? "Switch to USD" : "Switch to MAD"
              }
              disabled={!currency.available}
              onPress={currency.toggle}
            />
            <Button
              secondary
              isIconOnly
              icon={hidden ? EyeSlashIcon : EyeIcon}
              accessibilityLabel={hidden ? "Show balance" : "Hide balance"}
              onPress={() => setHidden((value) => !value)}
            />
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
                hidden={hidden}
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
          {currency.usdRate !== null && (
            <View className="items-center">
              <RateAttribution />
            </View>
          )}
          <TransactionActions
            presets={data.presets}
            enabled={canEditCapital(scenario)}
          />
          {scenario !== "Loading" && scenario !== "Error" && (
            <LatestTransactions transactions={data.transactions} />
          )}
        </View>
      </SafeAreaView>
      <CapitalSettings
        visible={settings}
        balance={data.dailyCapitalCents.at(-1)}
        editable={canEditCapital(scenario)}
        onClose={() => setSettings(false)}
      />
    </View>
  );
}
