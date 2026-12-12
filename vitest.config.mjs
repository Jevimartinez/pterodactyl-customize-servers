import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
    esbuild: { jsx: 'automatic' },
    test: { include: ['tests/**/*.test.jsx'], environment: 'jsdom', restoreMocks: true },
    resolve: { alias: [
        { find: /^@pterodactyl\/sdk(\/theme)?$/, replacement: fileURLToPath(new URL('./tests/sdk.jsx', import.meta.url)) },
    ] },
});
