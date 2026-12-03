import { requireNativeModule } from "expo";

export function comparePin(pin: string, verifier: string): Promise<boolean> {
  return requireNativeModule<{
    compare(pin: string, verifier: string): Promise<boolean>;
  }>("PinVerifier").compare(pin, verifier);
}
