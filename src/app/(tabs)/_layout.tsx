import { Icon } from "@/src/components/ui/Icon";
import { useCSSVariable, useResolveClassNames } from "uniwind";
import { Tabs } from "expo-router";
import { HouseIcon } from "phosphor-react-native/src/icons/House";
import { AirplaneTakeoffIcon } from "phosphor-react-native/src/icons/AirplaneTakeoff";
import { ChartBarIcon } from "phosphor-react-native/src/icons/ChartBar";
import { Platform, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const tabs = [
  { name: "index", title: "Home", Icon: HouseIcon },
  { name: "runway", title: "Runway", Icon: AirplaneTakeoffIcon },
  { name: "analytics", title: "Analytics", Icon: ChartBarIcon },
] as const;

export default function TabLayout() {
  const [accent, text, selected] = useCSSVariable([
    "--color-tab-active",
    "--color-text",
    "--color-selection",
  ]);
  const dock = useResolveClassNames("bg-canvas border border-text/20 rounded-full");
  const labelGap = useResolveClassNames("ms-gap");
  const { width, fontScale } = useWindowDimensions();
  const { bottom, left, right } = useSafeAreaInsets();
  const available = width - 2 * Math.max(12, left, right);
  const stacked = available < 296 || fontScale > 1.2;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarLabelPosition: stacked ? "below-icon" : "beside-icon",
        tabBarStyle: {
          ...dock,
          alignSelf: "center",
          width: Math.min(available, 316 * Math.max(1, fontScale)),
          height: stacked ? 44 + Math.ceil(18 * fontScale) : 54,
          marginTop: 4,
          marginBottom: Math.max(8, bottom),
          paddingHorizontal: 4,
          paddingTop: 4,
          paddingBottom: 4,
          elevation: 3,
        },
        tabBarItemStyle: { borderRadius: 60, overflow: "hidden" },
        tabBarActiveBackgroundColor: Platform.OS === "web" ? "var(--color-selection)" : selected?.toString(),
        tabBarActiveTintColor: Platform.OS === "web" ? "var(--color-tab-active)" : accent?.toString(),
        tabBarInactiveTintColor: text?.toString(),
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: "600",
          marginStart: stacked ? 0 : labelGap.marginStart,
          marginEnd: 0,
        },
      }}
    >
      {tabs.map(({ name, title, Icon: glyph }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title,
            tabBarIcon: ({ color, focused }) => (
              <Icon
                glyph={glyph}
                color={typeof color === "string" ? color : undefined}
                size={20}
                weight={focused ? "fill" : "duotone"}
              />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
