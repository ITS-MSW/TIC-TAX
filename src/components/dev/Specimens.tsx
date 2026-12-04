import { PriceTag } from "@/src/components/ui/PriceTag";
import { parseCapital } from "@/src/lib/money";
import { useState } from "react";
import { View } from "react-native";
import { ArrowCounterClockwiseIcon } from "phosphor-react-native/src/icons/ArrowCounterClockwise";
import { WalletIcon } from "phosphor-react-native/src/icons/Wallet";
import { Button } from "@/src/components/ui/Button";
import { Card } from "@/src/components/ui/Card";
import { Icon, iconWeights } from "@/src/components/ui/Icon";
import { Input } from "@/src/components/ui/Input";
import { SegmentedChoice } from "@/src/components/ui/SegmentedChoice";
import { Select } from "@/src/components/ui/Select";
import { Sheet } from "@/src/components/ui/Sheet";
import { Typography } from "@/src/components/ui/Typography";
import { EmptyState } from "@/src/components/ui/EmptyState";
import { ListIcon } from "phosphor-react-native/src/icons/List";

export function Foundations() {
  return (
    <View className="gap-gap">
      <Card>
        <Typography variant="heading">Type scale</Typography>
        {(["title", "heading", "body", "label", "caption"] as const).map(
          (variant) => (
            <View key={variant} className="gap-gap py-1">
              <Typography variant="caption">{variant}</Typography>
              <Typography variant={variant}>Account balance</Typography>
            </View>
          ),
        )}
      </Card>
      <Card>
        <Typography variant="heading">Phosphor weights</Typography>
        <View className="flex-row flex-wrap gap-gap">
          {iconWeights.map((weight) => (
            <View key={weight} className="items-center gap-gap">
              <Icon glyph={WalletIcon} weight={weight} />
              <Typography variant="caption">{weight}</Typography>
            </View>
          ))}
        </View>
      </Card>
    </View>
  );
}

export function Actions() {
  const [loading, setLoading] = useState(false);
  const [count, setCount] = useState(0);
  return (
    <Card>
      <Typography variant="heading">Buttons</Typography>
      <View className="flex-row items-center gap-gap">
        <Button
          label={loading ? "Saving" : "Save"}
          loading={loading}
          onPress={() => setCount(count + 1)}
        />
        <Button
          secondary
          isIconOnly
          icon={ArrowCounterClockwiseIcon}
          accessibilityLabel="Reset saves"
          disabled={count === 0}
          loading={loading}
          onPress={() => setCount(0)}
        />
      </View>
      <Button
        fullWidth
        label={loading ? "Clear loading state" : "Show loading state"}
        secondary
        onPress={() => setLoading(!loading)}
      />
      <Button label="Unavailable" disabled onPress={() => {}} />
      <Typography variant="caption" accessibilityLiveRegion="polite">
        Saves · {count}
      </Typography>
    </Card>
  );
}

export function Fields() {
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");
  return (
    <Card>
      <Input
        label="Amount in MAD"
        placeholder="0.00"
        value={amount}
        onChangeText={setAmount}
        keyboardType="decimal-pad"
      />
      <Select
        label="Category"
        value={category}
        options={["Food", "Taxi", "SaaS"]}
        onChange={setCategory}
      />
      <Input placeholder="MAD" label="Currency" value="MAD" editable={false} />
      <Select
        label="Account"
        value="Personal"
        options={["Personal"]}
        disabled
        onChange={() => {}}
      />
    </Card>
  );
}

type Entry = { kind: string; cents: number };

export function Entries() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState<number | null>(null);
  const [amount, setAmount] = useState("");
  const [kind, setKind] = useState("Expense");
  const cents = parseCapital(amount);
  const valid = cents !== null && cents > 0;

  return (
    <View className="gap-gap">
      <Button
        label="Add entry"
        onPress={() => {
          setKind("Expense");
          setAmount("");
          setAdding(true);
        }}
      />
      {entries.length === 0 && (
        <Card>
          <EmptyState glyph={ListIcon} message="No entries" />
        </Card>
      )}
      {entries.map((entry, index) => (
        <Card key={index}>
          <View className="flex-row flex-wrap items-center justify-between gap-gap">
            <Typography>{entry.kind}</Typography>
            <PriceTag cents={entry.cents} />
            <Button
              label="Remove"
              secondary
              onPress={() => setRemoving(index)}
            />
          </View>
        </Card>
      ))}
      <Sheet
        title="New entry"
        visible={adding}
        onClose={() => setAdding(false)}
      >
        <SegmentedChoice
          label="Entry type"
          options={["Expense", "Income"]}
          value={kind}
          onChange={setKind}
        />
        <Input
          label="Amount in MAD"
          placeholder="0.00"
          value={amount}
          onChangeText={setAmount}
          keyboardType="decimal-pad"
        />
        <Button
          label="Add"
          disabled={!valid}
          onPress={() => {
            if (!valid) return;
            setEntries([...entries, { kind, cents }]);
            setAdding(false);
          }}
        />
        <Button label="Cancel" secondary onPress={() => setAdding(false)} />
      </Sheet>
      <Sheet
        title="Remove entry?"
        visible={removing !== null}
        onClose={() => setRemoving(null)}
      >
        <Button
          label="Remove entry"
          onPress={() => {
            setEntries(entries.filter((_, index) => index !== removing));
            setRemoving(null);
          }}
        />
        <Button label="Cancel" secondary onPress={() => setRemoving(null)} />
      </Sheet>
    </View>
  );
}
