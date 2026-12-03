import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const key = "tic-tax.biometric-unlock.v1";
const options = {
  keychainService: "tic-tax.biometric-unlock",
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  requireAuthentication: true,
  authenticationPrompt: "Unlock TIC-TAX",
};

export const biometricsAvailable = SecureStore.canUseBiometricAuthentication;
export const readCredential = () => SecureStore.getItemAsync(key, options);
export const deleteCredential = () => SecureStore.deleteItemAsync(key, options);

export async function createCredential(id: string) {
  // Recover from a previous enrollment interrupted before the lock record was saved.
  await deleteCredential();
  await SecureStore.setItemAsync(key, id, {
    ...options,
    authenticationPrompt: "Enable biometric unlock",
  });
  // Android authenticates on creation. The iOS Keychain authenticates on first read.
  if (Platform.OS === "ios" && (await readCredential()) !== id)
    throw new Error("Couldn’t confirm enrollment");
}
