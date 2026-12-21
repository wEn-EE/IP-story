import { defineConfig } from 'vitest/config';
import path from 'node:path';

export default defineConfig({
  resolve: {
    alias: {
      '@ip-hua/contracts': path.resolve(__dirname, 'packages/contracts/src/index.ts'),
      '@ip-hua/core': path.resolve(__dirname, 'packages/core/src/index.ts'),
      '@ip-hua/adapters': path.resolve(__dirname, 'packages/adapters/src/index.ts'),
      '@ip-hua/design-tokens': path.resolve(__dirname, 'packages/design-tokens/src/index.ts'),
      '@ip-hua/ui': path.resolve(__dirname, 'packages/ui/src/index.ts'),
    },
  },
  test: {
    globals: true,
    environment: 'node',
    include: [
      'packages/**/*.test.ts',
      'packages/**/*.test.tsx',
      'apps/**/*.test.ts',
      'apps/**/*.test.tsx',
    ],
    testTimeout: 15000,
  },
});
