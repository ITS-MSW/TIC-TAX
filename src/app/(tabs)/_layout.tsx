import { Icon } from "@/src/components/ui/Icon";
import { useCSSVariable, useResolveClassNames } from "uniwind";
import { Tabs } from "expo-router";
import { HouseIcon } from "phosphor-react-native/src/icons/House";
import { AirplaneTakeoffIcon } from "phosphor-react-native/src/icons/AirplaneTakeoff";
import { NotepadIcon } from "phosphor-react-native/src/icons/Notepad";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const tabs = [
  { name: "index", title: "Home", Icon: HouseIcon },
  { name: "runway", title: "Runway", Icon: AirplaneTakeoffIcon },
  { name: "sandbox", title: "Regrets", Icon: NotepadIcon },
] as const;

export default function TabLayout() {
  const [surface, edge, accent, muted] = useCSSVariable([
    "--color-canvas",
    "--color-surface",
    "--color-tab-active",
    "--color-muted",
  ]);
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
          borderTopColor: edge?.toString(),
          height: tabBarHeight,
          paddingBottom: tabBarPaddingBottom,
          paddingTop: 10,
          elevation: 0,
          shadowOpacity: 0,
        },
        tabBarActiveTintColor: accent?.toString(),
        tabBarInactiveTintColor: muted?.toString(),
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
                weight={focused ? "fill" : "regular"}
              />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
