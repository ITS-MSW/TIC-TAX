import { openDatabaseSync } from "expo-sqlite";
import { Ledger } from "./store";
import { privateDirectory } from "./directory";

export const openNativeLedger = () =>
  new Ledger(
    openDatabaseSync("tic-tax-postings-v1.db", {}, privateDirectory().uri),
  );
