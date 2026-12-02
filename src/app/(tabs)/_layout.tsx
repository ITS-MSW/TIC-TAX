import { Icon } from "@/src/components/ui/Icon";
import { useCSSVariable, useResolveClassNames } from "uniwind";
import { Tabs, useSegments } from "expo-router";
import { HouseIcon } from "phosphor-react-native/src/icons/House";
import { AirplaneTakeoffIcon } from "phosphor-react-native/src/icons/AirplaneTakeoff";
import { ChartBarIcon } from "phosphor-react-native/src/icons/ChartBar";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const tabs = [
  { name: "index", title: "Home", Icon: HouseIcon },
  { name: "(runway)", title: "Runway", Icon: AirplaneTakeoffIcon },
  { name: "analytics", title: "Analytics", Icon: ChartBarIcon },
] as const;

export default function TabLayout() {
  const [surface, accent, text] = useCSSVariable([
    "--color-canvas",
    "--color-tab-active",
    "--color-text",
  ]);
  const receiptOpen = useSegments().at(-1) === "sandbox";
  const labelSpacing = useResolveClassNames("mt-gap");
  const { bottom } = useSafeAreaInsets();
  const tabBarPaddingBottom = Math.max(bottom, 12);
  const tabBarHeight = 62 + tabBarPaddingBottom;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: surface?.toString(),
          display: receiptOpen ? "none" : "flex",
          borderTopWidth: 0,
          height: tabBarHeight,
          paddingBottom: tabBarPaddingBottom,
          paddingTop: 10,
          elevation: 0,
          shadowOpacity: 0,
        },
        tabBarActiveTintColor: accent?.toString(),
        tabBarInactiveTintColor: text?.toString(),
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: "bold",
          ...labelSpacing,
        },
      }}
    >
      {tabs.map(({ name, title, Icon: glyph }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title,
            tabBarIcon: ({ color, focused, size }) => (
              <Icon
                glyph={glyph}
                color={typeof color === "string" ? color : undefined}
                size={size}
                weight={focused ? "fill" : "duotone"}
              />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
