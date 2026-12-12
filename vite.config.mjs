import { defineExtensionConfig } from './.sdk/packages/sdk/vite.mjs';

const config = defineExtensionConfig({ entry: 'client/index.tsx' });
config.build.sourcemap = false;
export default config;
