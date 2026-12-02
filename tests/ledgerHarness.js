import { Database } from "bun:sqlite";
import { Ledger } from "../src/components/data/ledger/store";
import {
  effects,
  nextBill,
  validate,
} from "../src/components/data/ledger/actions";

export function sqlite(path = ":memory:") {
  const db = new Database(path);
  return new Ledger({
    execSync: (sql) => db.exec(sql),
    runSync: (sql, ...args) => db.query(sql).run(...args),
    getAllSync: (sql, ...args) => db.query(sql).all(...args),
    isInTransactionSync: () => db.inTransaction,
    closeSync: () => db.close(),
  });
}

export function profile(opening = 0, start = "2026-01-01") {
  const ledger = sqlite();
  ledger.open(opening, start);
  const act = (key, action, day = start) =>
    ledger.write(
      key,
      JSON.stringify(action),
      day,
      (data) => effects(action, data, key, day),
      validate,
    );
  function catchUp(day) {
    let data = ledger.read(day),
      bill;
    while ((bill = nextBill(data, day))) data = act(bill.key, bill.action, day);
    return data;
  }
  return { ledger, act, catchUp };
}
