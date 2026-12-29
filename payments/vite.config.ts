import { cloudflare } from "@cloudflare/vite-plugin";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [cloudflare({ inspectorPort: 9229 })],
  server: {
    host: "127.0.0.1",
    port: 8787,
    strictPort: true,
    fs: {
      deny: [".env", ".env.*", "*.{crt,pem}", "**/.git/**", "**/.dev.vars*", "**/.cloudflare/**"],
    },
  },
});
