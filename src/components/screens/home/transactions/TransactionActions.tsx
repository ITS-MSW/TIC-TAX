import { useState } from "react";
import { Keyboard, Pressable, View } from "react-native";
import { ArrowDownLeftIcon } from "phosphor-react-native/src/icons/ArrowDownLeft";
import { ArrowUpRightIcon } from "phosphor-react-native/src/icons/ArrowUpRight";
import { SlidersHorizontalIcon } from "phosphor-react-native/src/icons/SlidersHorizontal";
import { DotsThreeIcon } from "phosphor-react-native/src/icons/DotsThree";
import {
  recordTransaction,
  removePreset,
  savePreset,
} from "@/src/components/data/capital";
import type { TransactionPreset } from "@/src/components/data/schema";
import { Button } from "@/src/components/ui/Button";
import { Icon } from "@/src/components/ui/Icon";
import { Sheet } from "@/src/components/ui/Sheet";
import { Typography } from "@/src/components/ui/Typography";
import { TransactionForm } from "./TransactionForm";
import { PresetCarousel } from "./PresetCarousel";
import { EmptyState } from "@/src/components/ui/EmptyState";
import { StackIcon } from "phosphor-react-native/src/icons/Stack";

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
                <Icon
                  glyph={actions[label]}
                  weight={label === "Outflow" ? "fill" : "duotone"}
                  size={22}
                />
              </View>
              <Typography variant="label">{label}</Typography>
            </Pressable>
          );
        })}
      </View>
      <Sheet size="large" title={title} visible={open} onClose={close}>
        {action === "Config" && !edit ? (
          <>
            {presets.length ? (
              <PresetCarousel presets={presets} action="Edit" onPick={setEdit} />
            ) : (
              <EmptyState glyph={StackIcon} message="No presets yet" />
            )}
            <Button
              fullWidth
              label="Add preset"
              onPress={() => setEdit("new")}
            />
          </>
        ) : (
          <TransactionForm
            key={action + (initial?.id ?? "")}
            inflowEntry={action === "Inflow"}
            initial={initial}
            presets={
              action === "Config"
                ? undefined
                : presets.filter(
                    (preset) => preset.isInflow === (action === "Inflow"),
                  )
            }
            onRemove={
              initial
                ? () => {
                    if (!removePreset(initial.id)) return false;
                    Keyboard.dismiss();
                    setEdit(null);
                    return true;
                  }
                : undefined
            }
            onSave={(draft, key, details) => {
              if (action === "Config") {
                if (!savePreset(draft, initial?.id, key)) return false;
                Keyboard.dismiss();
                setEdit(null);
                return true;
              }
              if (
                draft.amountCents === null ||
                !recordTransaction(
                  {
                    ...details,
                    name: draft.name,
                    icon: draft.icon,
                    amountCents:
                      draft.amountCents * (action === "Outflow" ? -1 : 1),
                  },
                  key,
                )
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
