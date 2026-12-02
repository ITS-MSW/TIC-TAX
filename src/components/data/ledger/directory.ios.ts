import { requireNativeModule } from "expo";
import { Directory } from "expo-file-system";

export function privateDirectory() {
  return new Directory(
    requireNativeModule<{ prepare(): string }>("LedgerDirectory").prepare(),
  );
}
