const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const projectRoot = __dirname;
const monorepoRoot = path.resolve(projectRoot, '../..');

const config = getDefaultConfig(projectRoot);

// Watch the entire monorepo so Metro can find packages across workspaces
config.watchFolders = [monorepoRoot];

// Enable symlink support so Metro can follow pnpm's virtual store symlinks
config.resolver.unstable_enableSymlinks = true;

// Enable package.json "exports" field resolution for workspace packages
config.resolver.unstable_enablePackageExports = true;

// Tell Metro where to look for node_modules
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
  path.resolve(monorepoRoot, 'node_modules'),
];

// Resolve .js imports to .ts files for TypeScript ESM workspace packages
// (TypeScript NodeNext convention: import './foo.js' actually refers to './foo.ts')
const originalResolveRequest = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  // If the import ends in .js, try resolving as .ts first
  if (moduleName.endsWith('.js')) {
    const tsName = moduleName.slice(0, -3) + '.ts';
    try {
      return context.resolveRequest(context, tsName, platform);
    } catch (_) {
      // fall through to normal resolution
    }
  }
  if (originalResolveRequest) {
    return originalResolveRequest(context, moduleName, platform);
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
