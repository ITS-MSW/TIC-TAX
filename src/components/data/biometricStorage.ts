// The web PIN gate never enrolls or reads native credentials.
export const biometricsAvailable = () => false;
export async function readCredential(): Promise<string | null> { return null; }
export async function createCredential(_id: string): Promise<void> {
  throw new Error("Biometrics unavailable");
}
export async function deleteCredential(): Promise<void> {
  throw new Error("Biometrics unavailable");
}
