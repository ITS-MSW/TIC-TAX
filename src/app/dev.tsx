import { Redirect, router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  Keyboard,
  Pressable,
  View,
  useWindowDimensions,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useResolveClassNames } from "uniwind";
import { SafeAreaView } from "react-native-safe-area-context";
import { ArrowLeftIcon } from "phosphor-react-native/src/icons/ArrowLeft";
import { CaretRightIcon } from "phosphor-react-native/src/icons/CaretRight";
import { ListIcon } from "phosphor-react-native/src/icons/List";
import { WalletIcon } from "phosphor-react-native/src/icons/Wallet";
import {
  Actions,
  Entries,
  Fields,
  Foundations,
} from "@/src/components/dev/Specimens";
import { Theme } from "@/src/components/dev/Theme";
import { Button } from "@/src/components/ui/Button";
import { Card } from "@/src/components/ui/Card";
import { Icon } from "@/src/components/ui/Icon";
import { Input } from "@/src/components/ui/Input";
import { SegmentedChoice } from "@/src/components/ui/SegmentedChoice";
import { Sheet } from "@/src/components/ui/Sheet";
import { Typography } from "@/src/components/ui/Typography";

const groups = [
  {
    id: "theme",
    title: "Theme",
    Preview: Theme,
    sample: (
      <View className="flex-row overflow-hidden rounded-outer">
        <View className="h-20 flex-[3] bg-primary" />
        <View className="flex-[2] bg-secondary" />
        <View className="flex-1 bg-text" />
        <View className="flex-1 bg-foreground" />
      </View>
    ),
  },
  {
    id: "foundations",
    title: "Typography & icons",
    Preview: Foundations,
    sample: (
      <View className="flex-row flex-wrap items-center gap-gap">
        <Typography variant="title">Aa</Typography>
        <Icon glyph={WalletIcon} size={32} />
      </View>
    ),
  },
  {
    id: "actions",
    title: "Buttons & cards",
    Preview: Actions,
    sample: <Button label="Save" onPress={() => {}} />,
  },
  {
    id: "fields",
    title: "Inputs & selects",
    Preview: Fields,
    sample: (
      <Input placeholder="MAD" label="Currency" value="MAD" editable={false} />
    ),
  },
  {
    id: "entries",
    title: "Lists & dialogs",
    Preview: Entries,
    sample: (
      <SegmentedChoice
        label="Entry type"
        options={["In", "Out"]}
        value="In"
        onChange={() => {}}
      />
    ),
  },
] as const;

export default function ComponentPage() {
  const contentStyle = useResolveClassNames("gap-gap p-page");
  const { group } = useLocalSearchParams<{ group?: string }>();
  const section = groups.find((item) => item.id === group);
  const [menuOpen, setMenuOpen] = useState(false);
  const { width, fontScale } = useWindowDimensions();
  if (!__DEV__) return <Redirect href="/" />;

  const navigate = (id: string) => {
    Keyboard.dismiss();
    setMenuOpen(false);
    router.setParams({ group: id });
  };

  return (
    <View className="flex-1 bg-canvas">
      <SafeAreaView style={{ flex: 1 }}>
        <View className="flex-row items-center justify-between gap-gap px-page">
          <Pressable
            accessibilityRole="button"
            onPress={() => (section ? navigate("") : router.dismissTo("/"))}
            className="min-h-control flex-row items-center gap-gap active:opacity-75"
          >
            <Icon glyph={ArrowLeftIcon} size={18} />
            <Typography variant="label">
              {section ? "All components" : "Home"}
            </Typography>
          </Pressable>
          {section && (
            <Button
              secondary
              isIconOnly
              icon={ListIcon}
              accessibilityLabel="Browse categories"
              onPress={() => {
                Keyboard.dismiss();
                setMenuOpen(true);
              }}
            />
          )}
        </View>
        <KeyboardAwareScrollView
          key={section?.id ?? "overview"}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={contentStyle}
        >
          <Typography variant="title">
            {section?.title ?? "Components"}
          </Typography>
          {!section && (
            <Button secondary label="Stillia" onPress={() => router.push("/stillia")} />
          )}
          {section ? (
            <section.Preview />
          ) : (
            <View className="flex-row flex-wrap gap-gap">
              {groups.map(({ id, title, sample }) => (
                <View
                  key={id}
                  className={
                    id === "theme" || width / fontScale < 380
                      ? "w-full"
                      : "grow basis-[45%]"
                  }
                >
                  <Card>
                    <View
                      pointerEvents="none"
                      accessibilityElementsHidden
                      importantForAccessibility="no-hide-descendants"
                      aria-hidden
                    >
                      <View className="min-h-20 justify-center">{sample}</View>
                      <View className="min-h-control flex-row items-center justify-between gap-gap">
                        <View className="flex-1">
                          <Typography variant="label">{title}</Typography>
                        </View>
                        <Icon glyph={CaretRightIcon} size={16} />
                      </View>
                    </View>
                  </Card>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={title}
                    onPress={() => navigate(id)}
                    className="absolute inset-0 rounded-outer active:bg-selection"
                  />
                </View>
              ))}
            </View>
          )}
        </KeyboardAwareScrollView>
        <Sheet
          title="Categories"
          visible={menuOpen}
          onClose={() => setMenuOpen(false)}
        >
          {groups.map(({ id, title }) => (
            <Button
              key={id}
              fullWidth
              secondary={id !== section?.id}
              label={title}
              onPress={() => navigate(id)}
            />
          ))}
        </Sheet>
      </SafeAreaView>
    </View>
  );
}
