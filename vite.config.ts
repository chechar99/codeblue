import { defineConfig } from 'vitest/config';

// Base relativo al project page de GitHub Pages: https://<user>.github.io/codeblue/
export default defineConfig({
  base: '/codeblue/',
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'tests/**/*.test.ts'],
  },
});
