// Harness-owned build config (spec 0001, R9): the same Lovable config, plus
// prerendering "/" so the build also yields a static site (.output/public)
// that CI can serve and Pages can host. Lovable's vite.config.ts is untouched.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  tanstackStart: {
    server: { entry: "server" },
    prerender: { enabled: true, crawlLinks: false },
    pages: [{ path: "/" }],
  },
});
