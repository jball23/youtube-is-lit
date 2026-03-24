// @ts-check
import { defineConfig } from 'vite';

export default defineConfig({
  // Expose all VITE_* env variables to the client bundle
  envPrefix: 'VITE_',
});
