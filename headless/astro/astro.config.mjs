import { defineConfig, envField } from "astro/config";
import { loadEnv } from "vite";

// Astro doesn't put .env into process.env while it loads this file, so read it with Vite.
const { SITE_URL } = loadEnv(process.env.NODE_ENV ?? "development", process.cwd(), "");

export default defineConfig({
  // Your frontend address. Set the same origin as Frontend address in Notra,
  // so entry.url and seo.canonicalUrl point at the pages this build writes.
  site: SITE_URL || "http://localhost:4321",
  output: "static",
  env: {
    schema: {
      NOTRA_SITE_ORIGIN: envField.string({
        context: "server",
        access: "secret",
        default: "https://kestrel-headless.notra.site",
      }),
      NOTRA_CONTENT_KEY: envField.string({ context: "server", access: "secret" }),
    },
  },
  integrations: [
    {
      name: "require-site-url",
      hooks: {
        "astro:config:setup": ({ command }) => {
          if (command === "build" && !SITE_URL) {
            throw new Error(
              "SITE_URL is not set. Set it to this website's public URL, like https://www.kestrelmaps.app, the same origin as Frontend address in Notra.",
            );
          }
        },
      },
    },
  ],
});
