import ExpoModulesCore
import Foundation

public class LedgerDirectoryModule: Module {
  public func definition() -> ModuleDefinition {
    Name("LedgerDirectory")

    Function("prepare") { () throws -> String in
      let manager = FileManager.default
      let documents = try manager.url(for: .documentDirectory, in: .userDomainMask, appropriateFor: nil, create: false)
      var directory = documents.appendingPathComponent("financial-ledger-v1", isDirectory: true)
      try manager.createDirectory(at: directory, withIntermediateDirectories: true)
      var attributes = URLResourceValues()
      attributes.isExcludedFromBackup = true
      try directory.setResourceValues(attributes)
      return directory.absoluteString
    }
  }
}
