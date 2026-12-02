import { Directory, Paths } from "expo-file-system";

export function privateDirectory() {
  const root = new Directory(Paths.document, "financial-ledger-v1");
  root.create({ idempotent: true });
  return root;
}
