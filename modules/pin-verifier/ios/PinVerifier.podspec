Pod::Spec.new do |s|
  s.name = 'PinVerifier'
  s.version = '1.0.0'
  s.summary = 'Verify existing TIC-TAX PIN hashes off the JavaScript thread.'
  s.author = 'TIC-TAX'
  s.homepage = 'https://github.com/purple-orca/tic-tax'
  s.source = { :git => s.homepage + '.git' }
  s.license = { :type => 'MIT', :file => '../../../LICENSE' }
  s.platform = :ios, '16.4'
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.dependency 'libbcrypt', '1.3.0'
  s.source_files = '*.swift'
  s.pod_target_xcconfig = { 'DEFINES_MODULE' => 'YES' }
end
