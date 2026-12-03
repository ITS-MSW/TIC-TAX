import ExpoModulesCore
import libbcrypt

private enum VerificationError: Error {
  case invalidHash
}

public final class PinVerifierModule: Module {
  public func definition() -> ModuleDefinition {
    Name("PinVerifier")
    AsyncFunction("compare") { (pin: String, verifier: String) -> Bool in
      let result = bcrypt_checkpw(pin, verifier)
      guard result >= 0 else { throw VerificationError.invalidHash }
      return result == 0
    }
  }
}
