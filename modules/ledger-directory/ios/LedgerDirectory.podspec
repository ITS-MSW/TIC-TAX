Pod::Spec.new do |s|
  s.name = 'LedgerDirectory'
  s.version = '1.0.0'
  s.summary = 'Prepare the backup-excluded TIC-TAX ledger directory.'
  s.author = 'TIC-TAX'
  s.homepage = 'https://github.com/purple-orca/tic-tax'
  s.source = { :git => s.homepage + '.git' }
  s.license = { :type => 'MIT', :file => '../../../LICENSE' }
  s.platform = :ios, '16.4'
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.source_files = '*.swift'
  s.pod_target_xcconfig = { 'DEFINES_MODULE' => 'YES' }
end
