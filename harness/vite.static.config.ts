// Harness-owned build config (spec 0001, R9 and step 9): the same Lovable
// config, plus prerendering "/" so the build is a static site (.output/public)
// that CI can serve and GitHub Pages can host. UI_BASE sets the path the site
// is served under (Pages: /dev-harness-lab/); it defaults to "/".
// Lovable's vite.config.ts is untouched.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

const base = process.env.UI_BASE ?? "/";

export default defineConfig({
  vite: { base },
  tanstackStart: {
    server: { entry: "server" },
    router: { basepath: base },
    prerender: { enabled: true, crawlLinks: false },
    pages: [{ path: "/" }],
  },
});
