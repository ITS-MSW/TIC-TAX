package expo.modules.pinverifier

import at.favre.lib.crypto.bcrypt.BCrypt
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class PinVerifierModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("PinVerifier")
    AsyncFunction("compare") { pin: String, verifier: String ->
      val result = BCrypt.verifyer().verify(pin.toCharArray(), verifier)
      check(result.validFormat) { "Invalid PIN verifier" }
      result.verified
    }
  }
}
