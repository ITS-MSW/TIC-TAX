import { Redirect, router, useLocalSearchParams } from "expo-router";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Actions,
  Entries,
  Fields,
  Foundations,
} from "@/src/components/dev/Specimens";
import { Button } from "@/src/components/ui/Button";
import { Icon } from "@/src/components/ui/Icon";
import { CaretRightIcon } from "phosphor-react-native/src/icons/CaretRight";
import { Typography } from "@/src/components/ui/Typography";

const groups = [
  { id: "foundations", title: "Typography & icons", Preview: Foundations },
  { id: "actions", title: "Buttons & cards", Preview: Actions },
  { id: "fields", title: "Inputs & selects", Preview: Fields },
  { id: "entries", title: "Lists & dialogs", Preview: Entries },
] as const;

export default function ComponentPage() {
  const { group } = useLocalSearchParams<{ group?: string }>();
  const section = groups.find((item) => item.id === group);
  if (!__DEV__) return <Redirect href="/" />;

  return (
    <View className="flex-1 bg-canvas">
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView
          automaticallyAdjustKeyboardInsets
          keyboardShouldPersistTaps="handled"
          contentContainerClassName="gap-4 p-page"
        >
          <Typography variant="title">
            {section?.title ?? "Components"}
          </Typography>
          {section ? (
            <>
              <Button
                label="All components"
                secondary
                onPress={() => router.setParams({ group: "" })}
              />
              <section.Preview />
            </>
          ) : (
            <>
              {groups.map(({ id, title }) => (
                <Pressable
                  key={id}
                  accessibilityRole="button"
                  accessibilityLabel={title}
                  onPress={() => router.setParams({ group: id })}
                  className="min-h-control flex-row items-center justify-between rounded-panel border border-edge bg-surface p-4 active:opacity-75"
                >
                  <Typography variant="label">{title}</Typography>
                  <Icon glyph={CaretRightIcon} size={18} />
                </Pressable>
              ))}
              <Button
                label="Home"
                secondary
                onPress={() => router.dismissTo("/")}
              />
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
