import { router } from "expo-router";
import { PlusIcon } from "phosphor-react-native/src/icons/Plus";
import { ReceiptIcon } from "phosphor-react-native/src/icons/Receipt";
import { Button } from "@/src/components/ui/Button";

export function RunwayActions({
  editable,
  onAdd,
}: {
  editable: boolean;
  onAdd: () => void;
}) {
  return (
    <Button.Row>
      <Button.RowItem
        pill
        secondary
        leadingIcon={ReceiptIcon}
        label="Preview purchase"
        onPress={() => router.navigate("/sandbox")}
      />
      <Button.RowItem
        pill
        leadingIcon={PlusIcon}
        label="Add sub"
        accessibilityLabel="Add subscription"
        disabled={!editable}
        onPress={onAdd}
      />
    </Button.Row>
  );
}
