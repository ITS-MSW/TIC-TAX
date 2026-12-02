import { openDatabaseSync } from "expo-sqlite";
import { Ledger } from "./store";

export const openNativeLedger = () =>
  new Ledger(openDatabaseSync("tic-tax-postings-v1.db"));
