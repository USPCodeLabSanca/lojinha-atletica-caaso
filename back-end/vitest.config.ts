import { defineConfig } from 'vitest/config';
import tsconfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
  // Resolve os aliases declarados no tsconfig.json, inclusive os de bibliotecas Nest.
  plugins: [tsconfigPaths()],
  test: {
    globals: true,
    root: './',
    // Os testes HTTP/persistência usam a configuração e2e separada.
    include: ['**/*.spec.ts'],
  },
});
