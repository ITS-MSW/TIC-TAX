import { useState } from "react";
import { Keyboard, Pressable, View } from "react-native";
import { ArrowDownLeftIcon } from "phosphor-react-native/src/icons/ArrowDownLeft";
import { ArrowUpRightIcon } from "phosphor-react-native/src/icons/ArrowUpRight";
import { SlidersHorizontalIcon } from "phosphor-react-native/src/icons/SlidersHorizontal";
import { DotsThreeIcon } from "phosphor-react-native/src/icons/DotsThree";
import { PencilSimpleIcon } from "phosphor-react-native/src/icons/PencilSimple";
import {
  recordTransaction,
  removePreset,
  savePreset,
} from "../../data/capital";
import type { TransactionPreset } from "../../data/schema";
import { Button } from "../../ui/Button";
import { Icon } from "../../ui/Icon";
import { Sheet } from "../../ui/Sheet";
import { Typography } from "../../ui/Typography";
import { TransactionForm } from "./TransactionForm";
import { TransactionIcon } from "./TransactionIcon";

const actions = {
  Inflow: ArrowDownLeftIcon,
  Outflow: ArrowUpRightIcon,
  Config: SlidersHorizontalIcon,
  More: DotsThreeIcon,
} as const;
type Action = keyof typeof actions;

export function TransactionActions({
  presets,
  enabled,
}: {
  presets: readonly TransactionPreset[];
  enabled: boolean;
}) {
  const [action, setAction] = useState<Action>("Inflow");
  const [open, setOpen] = useState(false);
  const [edit, setEdit] = useState<TransactionPreset | "new" | null>(null);
  const initial = edit && edit !== "new" ? edit : undefined;
  const title =
    action !== "Config"
      ? action
      : edit === "new"
        ? "New preset"
        : edit
          ? "Edit preset"
          : "Transaction presets";
  function close() {
    Keyboard.dismiss();
    setOpen(false);
  }
  return (
    <>
      <View className="flex-row gap-gap px-page py-3">
        {(Object.keys(actions) as Action[]).map((label) => {
          const disabled = !enabled || label === "More";
          return (
            <Pressable
              key={label}
              accessibilityRole="button"
              accessibilityLabel={label}
              accessibilityState={{ disabled }}
              disabled={disabled}
              onPress={() => {
                setAction(label);
                setEdit(null);
                setOpen(true);
              }}
              className={`flex-1 items-center gap-gap active:opacity-75 ${disabled ? "opacity-50" : ""}`}
            >
              <View className="size-12 items-center justify-center rounded-outer bg-text/10">
                <Icon glyph={actions[label]} size={22} />
              </View>
              <Typography variant="label">{label}</Typography>
            </Pressable>
          );
        })}
      </View>
      <Sheet title={title} visible={open} onClose={close}>
        {action === "Config" && !edit ? (
          <>
            {presets.map((preset) => (
              <Pressable
                key={preset.id}
                accessibilityRole="button"
                accessibilityLabel={`Edit ${preset.name}`}
                onPress={() => setEdit(preset)}
                className="flex-row items-center gap-gap rounded-inner py-1 active:opacity-75"
              >
                <TransactionIcon name={preset.icon} />
                <View className="flex-1">
                  <Typography>{preset.name}</Typography>
                </View>
                <Icon glyph={PencilSimpleIcon} size={16} />
              </Pressable>
            ))}
            <Button
              fullWidth
              label="Add preset"
              onPress={() => setEdit("new")}
            />
          </>
        ) : (
          <TransactionForm
            key={action + (initial?.id ?? "")}
            initial={initial}
            presets={action === "Config" ? undefined : presets}
            onRemove={
              initial
                ? () => {
                    removePreset(initial.id);
                    Keyboard.dismiss();
                    setEdit(null);
                  }
                : undefined
            }
            onSave={(draft) => {
              if (action === "Config") {
                if (!savePreset(draft, initial?.id)) return false;
                Keyboard.dismiss();
                setEdit(null);
                return true;
              }
              if (
                draft.amountCents === null ||
                !recordTransaction({
                  ...draft,
                  amountCents:
                    draft.amountCents * (action === "Outflow" ? -1 : 1),
                })
              )
                return false;
              close();
              return true;
            }}
          />
        )}
      </Sheet>
    </>
  );
}
