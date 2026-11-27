import { router } from "expo-router";
import { TabPage } from "@/src/components/layout/TabPage";
import { Button } from "@/src/components/ui/Button";

export default function HomeScreen() {
  return (
    <TabPage title="Home">
      {__DEV__ && (
        <Button
          secondary
          label="Components"
          onPress={() => router.push("/dev")}
        />
      )}
    </TabPage>
  );
}
