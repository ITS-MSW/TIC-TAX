import { useEffect, useRef, useState, type ComponentRef } from "react";
import { router } from "expo-router";
import { FlaskIcon } from "phosphor-react-native/src/icons/Flask";
import { View } from "react-native";
import { Uniwind, useUniwind } from "uniwind";
import { applyAppearance, getAppearance } from "@/src/components/data/appearance";
import {
  resetCapital,
  scenarios,
  showScenario,
  type Scenario,
} from "@/src/components/data/capital";
import { Button } from "@/src/components/ui/Button";
import { Popover } from "@/src/components/ui/Popover";

export function MirageControl({ scenario }: { scenario: Scenario }) {
  const anchor = useRef<ComponentRef<typeof View>>(null);
  const [open, setOpen] = useState(false);
  const { theme } = useUniwind();
  const nextTheme = theme === "dark" ? "light" : "dark";
  useEffect(() => () => {
    applyAppearance(getAppearance());
  }, []);
  return (
    <View className="mr-auto">
      <View ref={anchor} collapsable={false}>
        <Button
          secondary
          isIconOnly
          icon={FlaskIcon}
          accessibilityLabel="Mirage"
          onPress={() => setOpen(true)}
        />
      </View>
      <Popover
        anchor={anchor}
        visible={open}
        label="Mirage"
        estimatedHeight={332}
        minWidth={160}
        onClose={() => setOpen(false)}
      >
        <View className="gap-gap rounded-inner bg-surface p-2">
          {scenarios.map((item) => (
            <Button
              key={item}
              label={item}
              secondary={scenario !== item}
              fullWidth
              onPress={() => {
                showScenario(item);
                setOpen(false);
              }}
            />
          ))}
          <Button
            label={`Switch to ${nextTheme}`}
            secondary
            fullWidth
            onPress={() => {
              Uniwind.setTheme(nextTheme);
              setOpen(false);
            }}
          />
          <Button
            label="Components"
            secondary
            fullWidth
            onPress={() => {
              setOpen(false);
              router.push("/dev");
            }}
          />
          <Button
            label="Reset"
            secondary
            fullWidth
            onPress={() => {
              resetCapital();
              setOpen(false);
            }}
          />
        </View>
      </Popover>
    </View>
  );
}
