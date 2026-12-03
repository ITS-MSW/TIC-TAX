import { createContext } from "react";

// Only a session opened with the app PIN can register a new biometric credential.
export const PinSession = createContext<string | null>(null);
