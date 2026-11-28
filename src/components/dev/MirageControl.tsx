import { useRef, useState, type ComponentRef } from "react";
import { View } from "react-native";
import {
  resetCapital,
  scenarios,
  showScenario,
  type Scenario,
} from "../data/capital";
import { Button } from "../ui/Button";
import { Popover } from "../ui/Popover";

export function MirageControl({ scenario }: { scenario: Scenario }) {
  const anchor = useRef<ComponentRef<typeof View>>(null);
  const [open, setOpen] = useState(false);
  return (
    <View className="absolute bottom-page right-page">
      <View ref={anchor} collapsable={false}>
        <Button secondary label="Mirage" onPress={() => setOpen(true)} />
      </View>
      <Popover
        anchor={anchor}
        visible={open}
        label="Mirage"
        estimatedHeight={244}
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
