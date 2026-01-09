import { defineConfig, Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

const languageStubPath = resolve(__dirname, 'src/stubs/language.ts');

// Custom plugin to resolve @/language for @kuaitu/core
function resolveLanguageStub(): Plugin {
  return {
    name: 'resolve-language-stub',
    enforce: 'pre',
    resolveId(id) {
      if (id === '@/language') {
        return languageStubPath;
      }
    },
  };
}

export default defineConfig({
  plugins: [resolveLanguageStub(), react()],
  root: resolve(__dirname, 'demo'),
  resolve: {
    alias: [
      { find: '@kuaitu/react', replacement: resolve(__dirname, 'src') },
      { find: /^@\//, replacement: resolve(__dirname, '../../src') + '/' },
    ],
  },
  optimizeDeps: {
    exclude: ['@kuaitu/core'],
    esbuildOptions: {
      plugins: [
        {
          name: 'resolve-language-stub',
          setup(build) {
            build.onResolve({ filter: /^@\/language$/ }, () => ({
              path: languageStubPath,
            }));
          },
        },
      ],
    },
  },
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      name: 'KuaituReact',
      fileName: 'index',
    },
    rollupOptions: {
      external: ['react', 'react-dom', 'fabric', '@kuaitu/core'],
    },
  },
});
