const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// lucide-react-native ships ESM (.mjs) files; Metro needs this extension
// explicitly enabled to resolve its internal relative imports.
config.resolver.sourceExts.push('mjs');
config.resolver.unstable_enablePackageExports = false;

module.exports = config;
