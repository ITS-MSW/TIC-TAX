import type {
  Goal,
  LedgerData,
  Subscription,
  Transaction,
  TransactionPreset,
} from "../schema";
import { checked, validDate } from "./money";

export interface Database {
  execSync(sql: string): void;
  runSync(sql: string, ...params: (string | number)[]): unknown;
  getAllSync<T>(sql: string, ...params: (string | number)[]): T[];
  isInTransactionSync(): boolean;
  closeSync(): void;
}

export type Change =
  | { type: "post"; row: Transaction & { date: string } }
  | { type: "reverse"; id: string; recordedAt: string }
  | { type: "adjust"; cents: number }
  | { type: "preset"; value: TransactionPreset }
  | { type: "service"; value: Subscription }
  | { type: "goal"; value: Goal }
  | { type: "remove"; collection: "preset" | "service"; id: string };

const schema = `
  CREATE TABLE opening (id INTEGER PRIMARY KEY CHECK(id=1), day TEXT NOT NULL, cents INTEGER NOT NULL) STRICT;
  CREATE TABLE operations (key TEXT PRIMARY KEY, request TEXT NOT NULL) STRICT;
  CREATE TABLE adjustments (key TEXT PRIMARY KEY REFERENCES operations(key), day TEXT NOT NULL, cents INTEGER NOT NULL) STRICT;
  CREATE TABLE postings (seq INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, day TEXT NOT NULL, cents INTEGER NOT NULL CHECK(cents<>0), details TEXT NOT NULL CHECK(json_valid(details))) STRICT;
  CREATE TABLE corrections (posting TEXT PRIMARY KEY REFERENCES postings(id), key TEXT NOT NULL UNIQUE REFERENCES operations(key), day TEXT NOT NULL, recordedAt TEXT NOT NULL) STRICT;
  CREATE TABLE entities (kind TEXT NOT NULL, id TEXT NOT NULL, value TEXT NOT NULL CHECK(json_valid(value)), PRIMARY KEY(kind,id)) STRICT;
  PRAGMA user_version=1;
`;

export class Ledger {
  constructor(readonly db: Database) {}

  private atomic<T>(work: () => T) {
    this.db.execSync("BEGIN IMMEDIATE");
    try {
      const result = work();
      this.db.execSync("COMMIT");
      return result;
    } catch (error) {
      if (this.db.isInTransactionSync()) this.db.execSync("ROLLBACK");
      throw error;
    }
  }

  open(cents: number, today: string) {
    checked(cents);
    if (!validDate(today)) throw new Error("Invalid opening date.");
    this.db.execSync("PRAGMA foreign_keys=ON");
    return this.atomic(() => {
      const [{ user_version }] = this.db.getAllSync<{ user_version: number }>(
        "PRAGMA user_version",
      );
      if (
        user_version === 0 &&
        !this.db.getAllSync(
          "SELECT name FROM sqlite_master WHERE name NOT LIKE 'sqlite_%'",
        ).length
      ) {
        this.db.execSync(schema);
        this.db.runSync("INSERT INTO opening VALUES(1,?,?)", today, cents);
      } else if (user_version !== 1)
        throw new Error("Unsupported ledger version.");
      return this.read(today);
    });
  }

  read(today: string): LedgerData {
    const [opening] = this.db.getAllSync<{ day: string; cents: number }>(
      "SELECT day,cents FROM opening WHERE id=1",
    );
    if (!opening || !validDate(opening.day))
      throw new Error("Missing ledger opening.");
    const deltas = new Map<string, bigint>();
    const add = (day: string, cents: number) => {
      if (!validDate(day)) throw new Error("Invalid ledger date.");
      deltas.set(day, (deltas.get(day) ?? BigInt(0)) + BigInt(checked(cents)));
    };
    add(opening.day, opening.cents);
    for (const row of this.db.getAllSync<{ day: string; cents: number }>(
      "SELECT day,cents FROM adjustments",
    ))
      add(row.day, row.cents);
    const corrections = new Map(
      this.db
        .getAllSync<{
          posting: string;
          key: string;
          day: string;
          recordedAt: string;
        }>("SELECT * FROM corrections")
        .map((c) => [
          c.posting,
          { id: c.key, date: c.day, recordedAt: c.recordedAt },
        ]),
    );
    const transactions = this.db
      .getAllSync<{ id: string; day: string; cents: number; details: string }>(
        "SELECT id,day,cents,details FROM postings ORDER BY day DESC, seq DESC",
      )
      .map(({ id, day, cents, details }): Transaction => {
        const reversed = corrections.get(id);
        if (!reversed) add(day, cents);
        return {
          ...JSON.parse(details),
          id,
          date: day,
          amountCents: cents,
          reversed,
        };
      });
    const balances: number[] = [];
    const days = [...deltas.keys()].sort();
    const end = Math.max(Date.parse(today), Date.parse(days[days.length - 1]));
    const start = Math.max(Date.parse(days[0]), end - 29 * 86400000);
    let balance = BigInt(0),
      i = 0;
    for (let time = start; time <= end; time += 86400000) {
      const day = new Date(time).toISOString().slice(0, 10);
      while (i < days.length && days[i] <= day) {
        balance += deltas.get(days[i++])!;
        checked(Number(balance));
      }
      balances.push(checked(Number(balance)));
    }
    const goals: Goal[] = [],
      subscriptions: Subscription[] = [],
      presets: TransactionPreset[] = [];
    for (const entity of this.db.getAllSync<{ kind: string; value: string }>(
      "SELECT kind,value FROM entities ORDER BY rowid",
    )) {
      const item = JSON.parse(entity.value);
      if (entity.kind === "goal") goals.push(item);
      else if (entity.kind === "service") subscriptions.push(item);
      else if (entity.kind === "preset") presets.push(item);
      else throw new Error("Unknown ledger record.");
    }
    return {
      dailyCapitalCents: balances,
      transactions,
      goals,
      subscriptions: subscriptions.sort(
        (a, b) => a.createdAt - b.createdAt || a.id.localeCompare(b.id),
      ),
      presets,
    };
  }

  write(
    key: string,
    request: string,
    today: string,
    build: (latest: LedgerData) => Change[],
    validate: (next: LedgerData) => void,
  ) {
    if (!key || !validDate(today)) throw new Error("Invalid ledger operation.");
    return this.atomic(() => {
      const [prior] = this.db.getAllSync<{ request: string }>(
        "SELECT request FROM operations WHERE key=?",
        key,
      );
      if (prior) {
        if (prior.request !== request) throw new Error("Conflicting retry.");
        return this.read(today);
      }
      const changes = build(this.read(today));
      this.db.runSync("INSERT INTO operations VALUES(?,?)", key, request);
      for (const change of changes) {
        if (change.type === "post") {
          const { id, date, amountCents, ...details } = change.row;
          if (!validDate(date) || !details.name.trim())
            throw new Error("Invalid posting.");
          this.db.runSync(
            "INSERT INTO postings(id,day,cents,details) VALUES(?,?,?,?)",
            id,
            date,
            checked(amountCents),
            JSON.stringify(details),
          );
        } else if (change.type === "reverse") {
          this.db.runSync(
            "INSERT INTO corrections VALUES(?,?,?,?)",
            change.id,
            key,
            today,
            change.recordedAt,
          );
        } else if (change.type === "adjust") {
          this.db.runSync(
            "INSERT INTO adjustments VALUES(?,?,?)",
            key,
            today,
            checked(change.cents),
          );
        } else if (change.type === "remove") {
          this.db.runSync(
            "DELETE FROM entities WHERE kind=? AND id=?",
            change.collection,
            change.id,
          );
        } else {
          this.db.runSync(
            "INSERT INTO entities VALUES(?,?,?) ON CONFLICT(kind,id) DO UPDATE SET value=excluded.value",
            change.type,
            change.value.id,
            JSON.stringify(change.value),
          );
        }
      }
      const result = this.read(today);
      validate(result);
      return result;
    });
  }
}
