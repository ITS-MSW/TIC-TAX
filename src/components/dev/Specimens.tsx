import { useState } from "react";
import { View } from "react-native";
import { WalletIcon } from "phosphor-react-native/src/icons/Wallet";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { Icon } from "../ui/Icon";
import { Input } from "../ui/Input";
import { SegmentedChoice } from "../ui/SegmentedChoice";
import { Select } from "../ui/Select";
import { Sheet } from "../ui/Sheet";
import { Typography } from "../ui/Typography";

export function Foundations() {
  return (
    <Card>
      <Typography variant="title">TIC-TAX</Typography>
      <Typography variant="heading">Account balance</Typography>
      <Typography>1,250.00 MAD</Typography>
      <Typography variant="label">Available</Typography>
      <Typography variant="caption">Moroccan dirham</Typography>
      <View className="flex-row flex-wrap gap-gap">
        {(["thin", "light", "regular", "bold", "fill", "duotone"] as const).map(
          (weight) => (
            <View key={weight} className="items-center gap-gap">
              <Icon glyph={WalletIcon} weight={weight} />
              <Typography variant="caption">{weight}</Typography>
            </View>
          ),
        )}
      </View>
    </Card>
  );
}

export function Actions() {
  const [loading, setLoading] = useState(false);
  const [count, setCount] = useState(0);
  return (
    <Card>
      <Typography variant="heading">Buttons</Typography>
      <Button
        label={loading ? "Saving" : "Save"}
        loading={loading}
        onPress={() => setCount(count + 1)}
      />
      <Button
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
      <Input label="Currency" value="MAD" editable={false} />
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

type Entry = { kind: string; amount: string };

export function Entries() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState<number | null>(null);
  const [amount, setAmount] = useState("");
  const [kind, setKind] = useState("Expense");
  const valid =
    /^\d+(?:[.,]\d{1,2})?$/.test(amount) &&
    Number(amount.replace(",", ".")) > 0;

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
          <Typography>No entries</Typography>
        </Card>
      )}
      {entries.map((entry, index) => (
        <Card key={index}>
          <View className="flex-row flex-wrap items-center justify-between gap-gap">
            <Typography>
              {entry.kind} · {entry.amount} MAD
            </Typography>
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
          value={amount}
          onChangeText={setAmount}
          keyboardType="decimal-pad"
        />
        <Button
          label="Add"
          disabled={!valid}
          onPress={() => {
            setEntries([...entries, { kind, amount }]);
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
