import { useState } from "react";
import { ActivityIndicator, useWindowDimensions, View } from "react-native";
import { router } from "expo-router";
import { ChartBarIcon } from "phosphor-react-native/src/icons/ChartBar";
import { EyeIcon } from "phosphor-react-native/src/icons/Eye";
import { EyeSlashIcon } from "phosphor-react-native/src/icons/EyeSlash";
import {
  useBalanceVisibility,
  useCurrency,
} from "@/src/components/data/currency";
import { GearSixIcon } from "phosphor-react-native/src/icons/GearSix";
import { LedgerPage } from "@/src/components/layout/LedgerPage";
import { useCSSVariable } from "uniwind";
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
  const [hidden, setHidden] = useBalanceVisibility();
  const currency = useCurrency();
  const [settings, setSettings] = useState(false);
  const { data, scenario } = useCapital();
  const ink = useCSSVariable("--color-text");
  return (
    <LedgerPage>
      <View className="flex-1 gap-gap py-gap">
        <View className="flex-row justify-end gap-gap px-page">
          {mirageEnabled && <MirageControl scenario={scenario} />}
          <Button
            secondary
            isIconOnly
            icon={ChartBarIcon}
            accessibilityLabel="Analytics"
            onPress={() => router.push("/analytics")}
          />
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
        <TransactionActions
          presets={data.presets}
          enabled={canEditCapital(scenario)}
        />
        {scenario !== "Loading" && scenario !== "Error" && (
          <LatestTransactions transactions={data.transactions} />
        )}
      </View>
      <CapitalSettings
        visible={settings}
        balance={data.dailyCapitalCents.at(-1)}
        editable={canEditCapital(scenario)}
        onClose={() => setSettings(false)}
      />
    </LedgerPage>
  );
}
