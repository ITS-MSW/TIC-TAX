import { requireNativeModule } from "expo";
export { canUseBiometricAuthentication as biometricsAvailable } from "expo-secure-store";

const lock = requireNativeModule<{
  accessBiometricCredential(id: string | null): Promise<string | null>;
  deleteBiometricCredential(): Promise<void>;
}>("PinVerifier");

export const readCredential = () => lock.accessBiometricCredential(null);
export const createCredential = (id: string) => lock.accessBiometricCredential(id);
export const deleteCredential = () => lock.deleteBiometricCredential();
