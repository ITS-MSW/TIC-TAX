import ExpoModulesCore
import libbcrypt
import LocalAuthentication
import Security

private enum VerificationError: Error {
  case invalidHash
  case biometricUnavailable
  case keychain(OSStatus)
}

private enum BiometricCredential {
  static var query: [String: Any] {
    [
      kSecClass as String: kSecClassGenericPassword,
      kSecAttrService as String: "tic-tax.biometric-credential.v1",
      kSecAttrAccount as String: "unlock"
    ]
  }

  static func remove() throws {
    let status = SecItemDelete(query as CFDictionary)
    guard status == errSecSuccess || status == errSecItemNotFound else {
      throw VerificationError.keychain(status)
    }
  }

  static func access(enrolling id: String?) async throws -> String? {
    let context = LAContext()
    defer { context.invalidate() }
    context.localizedFallbackTitle = ""
    let reason = id == nil ? "Unlock TIC-TAX" : "Enable biometric unlock"
    guard try await context.evaluatePolicy(.deviceOwnerAuthenticationWithBiometrics, localizedReason: reason),
          let state = context.evaluatedPolicyDomainState else {
      throw VerificationError.biometricUnavailable
    }

    // Reuse the successful scan for the Keychain operation.
    var item = query
    item[kSecUseAuthenticationContext as String] = context
    let prefix = state.base64EncodedString() + ":"
    if let id {
      guard let acl = SecAccessControlCreateWithFlags(
        nil, kSecAttrAccessibleWhenUnlockedThisDeviceOnly, .biometryCurrentSet, nil
      ) else { throw VerificationError.biometricUnavailable }
      try remove()
      item[kSecAttrAccessControl as String] = acl
      item[kSecValueData as String] = Data((prefix + id).utf8)
      let status = SecItemAdd(item as CFDictionary, nil)
      guard status == errSecSuccess else { throw VerificationError.keychain(status) }
      return id
    }

    item[kSecReturnData as String] = true
    var result: CFTypeRef?
    let status = SecItemCopyMatching(item as CFDictionary, &result)
    if status == errSecItemNotFound { return nil }
    guard status == errSecSuccess else { throw VerificationError.keychain(status) }
    guard let data = result as? Data, let value = String(data: data, encoding: .utf8),
          value.hasPrefix(prefix) else { return nil }
    return String(value.dropFirst(prefix.count))
  }
}

public final class PinVerifierModule: Module {
  public func definition() -> ModuleDefinition {
    Name("PinVerifier")
    AsyncFunction("accessBiometricCredential") { (id: String?) async throws -> String? in
      try await BiometricCredential.access(enrolling: id)
    }
    AsyncFunction("deleteBiometricCredential") {
      try BiometricCredential.remove()
    }
    AsyncFunction("compare") { (pin: String, verifier: String) -> Bool in
      let result = bcrypt_checkpw(pin, verifier)
      guard result >= 0 else { throw VerificationError.invalidHash }
      return result == 0
    }
  }
}
