# Headless Astro

Kestrel's field notes and changelog, a fully static Astro site built from a headless Notra site's content API. Every post, release, tag page and the sitemap are written to plain HTML at build time. When you publish, a small verified webhook handler starts a new build.

```text
astro build ──► https://kestrel-headless.notra.site/_notra/api/v1/...  ──► dist/ (static HTML)

Notra ── site.content.published ──► deploy-hook/worker.js ── verified ──► your host's build hook ──► astro build
```

**Live demo:** [notra-headless-astro.vercel.app](https://notra-headless-astro.vercel.app/blog), reading Notra's own Acme demo site.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fusenotra%2Fsites-examples%2Ftree%2Fmain%2Fheadless%2Fastro&env=NOTRA_SITE_ORIGIN,NOTRA_CONTENT_KEY,SITE_URL&envDescription=Your%20site%27s%20Notra%20address%2C%20a%20publishable%20key%20and%20this%20site%27s%20URL&envLink=https%3A%2F%2Fgithub.com%2Fusenotra%2Fsites-examples%2Ftree%2Fmain%2Fheadless%2Fastro%23environment-variables)
[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/usenotra/sites-examples&base=headless/astro)

## The code you write

```ts
// src/lib/notra.ts
import { NOTRA_CONTENT_KEY, NOTRA_SITE_ORIGIN } from "astro:env/server";
import { NotraSiteContent } from "@usenotra/sdk/sites";

export const notra = new NotraSiteContent({ site: NOTRA_SITE_ORIGIN, key: NOTRA_CONTENT_KEY });
```

```astro
---
// src/pages/blog/[...slug].astro
import { notra } from "../../lib/notra";

export async function getStaticPaths() {
  const entries = [];
  for await (const { slug } of notra.allEntries("blog")) {
    entries.push({ params: { slug }, props: { entry: await notra.entry("blog", slug) } });
  }
  return entries;
}
const { entry } = Astro.props;
---
<article set:html={entry.html} />
```

Everything else in this folder is layout and styling. Needs `@usenotra/sdk` 2.5.0 or later, the first version with `@usenotra/sdk/sites`.

**Docs:** [Headless quickstart](https://usenotra.com/docs/sites/headless/quickstart) · [Update on publish](https://usenotra.com/docs/sites/headless/webhooks) · [Caching, errors and limits](https://usenotra.com/docs/sites/headless/caching)

## Run it locally

1. In Notra, open your site, go to **Settings → Headless**, turn on **Content API** and create a key.
2. Set **Frontend address** to `http://localhost:4321` while you build, so every entry `url` and canonical link points here.
3. Then:

```bash
cp .env.example .env   # fill in NOTRA_SITE_ORIGIN and NOTRA_CONTENT_KEY
bun install
bun run dev
```

Open http://localhost:4321/blog. `astro dev` reads the API on every request. To check the real output:

```bash
SITE_URL=http://localhost:4321 bun run build
bun run preview
```

## How it works

- **[`src/lib/notra.ts`](./src/lib/notra.ts)** creates the SDK client from `astro:env`. `allEntries()` reads every listed entry of a section once with `notra.allEntries()`, then each entry's `html`, and every page of the build shares that result. A build makes one request per entry plus a few for the lists, far below the rate limit of 600 a minute.
- **Posts** live in [`src/pages/blog/[...slug].astro`](./src/pages/blog/[...slug].astro). `getStaticPaths` writes one page per post in every language at the same path as on the hosted site: `/blog/2026/launch`, and `/blog/de/2026/launch` for a translation. Each post shows its tags, authors, date, reading time, cover image and up to two related posts.
- **Lists** paginate with `/blog/page/2` and filter by tag at `/blog/tags/<slug>`. [`src/pages/changelog/index.astro`](./src/pages/changelog/index.astro) shows every release in full, and each release also gets its own page.
- **Hidden posts** (`hidden: true`) aren't listed, so they get no page. Add their slugs to `getStaticPaths` if you link to them.
- **Key safety:** `NOTRA_CONTENT_KEY` is a server secret in the `astro:env` schema. It's only read during the build and never reaches the browser.

### Canonical URLs and your frontend address

Set **Frontend address** in Notra to this site's origin, like `https://www.kestrelmaps.app`, and build with the same origin in `SITE_URL`. Notra then writes every `entry.url`, `seo.canonicalUrl`, `hreflang` URL, JSON-LD URL and sitemap URL on that origin, so the layout ([`src/layouts/Base.astro`](./src/layouts/Base.astro)):

- uses `seo.canonicalUrl` as the canonical link and `entry.url` plus `entry.alternates` for `hreflang`, and prints `seo.jsonLd` as is,
- links to `new URL(entry.url).pathname`, so a preview deployment links to itself,
- falls back to `SITE_URL` plus the path for list pages.

[`src/pages/sitemap.xml.ts`](./src/pages/sitemap.xml.ts) writes `/sitemap.xml` from `notra.sitemap()`, because your Notra site doesn't serve a site-wide sitemap once a frontend address is set. Images keep loading from your Notra site with absolute URLs.

### Styling the content

The API's `html` is the rendered Markdown with no CSS or scripts. [`src/styles/prose.css`](./src/styles/prose.css) styles it inside `.prose`: headings, lists, tables, quotes, code blocks with their light and dark Shiki colors, figures, videos and embeds, and the built-in components (callouts, tabs, steps, cards, accordions, code groups, badges and changelog updates). It follows `prefers-color-scheme`. A short script in the layout turns `<Tabs>` into real tabs.

## Rebuild on publish

A static site only changes when it's built again. Notra's `site.content.published` webhook fires once a deployment with changed posts or releases is live, and [`deploy-hook/worker.js`](./deploy-hook/worker.js) turns it into a build:

1. It reads the raw body and checks `x-notra-signature` with Web Crypto: HMAC-SHA256 over `<event id>.<delivery id>.<timestamp>.<body>` with the secret, compared in constant time.
2. It rejects a timestamp more than five minutes off, a missing or malformed secret and any other signature with `401`.
3. For `site.content.published`, it calls your host's build hook with an empty `POST`, and answers `502` if that fails so Notra retries later.

Don't point the Notra webhook straight at a build hook: build hook URLs accept any request, so anyone who learns the URL could trigger builds, and the hook can't tell a Notra event from noise.

Create the build hook on your host:

| Host | Where |
| --- | --- |
| Vercel | **Project → Settings → Git → Deploy Hooks** |
| Netlify | **Site configuration → Build & deploy → Build hooks** |
| Cloudflare Pages | **Settings → Builds → Deploy hooks** |

Then deploy the verifier as a Cloudflare Worker:

```bash
cd deploy-hook
bun install
bunx wrangler secret put NOTRA_WEBHOOK_SECRET   # from step 4 below
bunx wrangler secret put BUILD_HOOK_URL
bun run deploy
```

4. In Notra, open **Settings → Webhooks**, add the Worker's URL and pick `site.content.published`. Copy the signing secret into `NOTRA_WEBHOOK_SECRET`.

`worker.js` only uses `fetch`, `Request`, `Response` and the SDK's `verifyWebhook`, which runs on Web Crypto, so the same `fetch(request, env)` handler also runs as a Vercel or Netlify function, or in Deno or Bun: pass `process.env` as `env`. Delivery is at least once, so a rare duplicate event starts a second build. Hosts cancel or queue overlapping builds, so that's harmless.

## Deploy

Build with your public URL, then upload `dist/` anywhere that serves static files:

```bash
SITE_URL=https://www.kestrelmaps.app bun run build
```

On Vercel, Netlify or Cloudflare Pages, connect the repository (root directory `headless/astro` if you deploy from this repository), set the build command to `bun run build` and the output directory to `dist`, and add the environment variables below. The build stops with an error if `SITE_URL` is missing, so canonical links never point at `localhost`.

## Environment variables

| Name | Default | What it is |
| --- | --- | --- |
| `NOTRA_SITE_ORIGIN` | `https://kestrel-headless.notra.site` | The site's Notra address. The **API address** under **Headless** shows it |
| `NOTRA_CONTENT_KEY` | none | A publishable `npk_` key from **Headless → Keys**, read at build time |
| `SITE_URL` | `http://localhost:4321` in `astro dev`, required for `astro build` | This site's public origin, the same as **Frontend address** |
| `NOTRA_WEBHOOK_SECRET` | none | `deploy-hook` only: the `whsec_` signing secret of your webhook |
| `BUILD_HOOK_URL` | none | `deploy-hook` only: your host's build hook URL |

## Files

```text
astro.config.mjs                     static output, env schema, SITE_URL
src/lib/notra.ts                     the SDK client and the build-time entry lists
src/layouts/Base.astro               layout, canonical, hreflang, JSON-LD and the tabs script
src/components/                      post cards, the blog index and a changelog release
src/pages/blog/index.astro           the blog index
src/pages/blog/page/[page].astro     older posts
src/pages/blog/tags/[tag].astro      posts with a tag
src/pages/blog/[...slug].astro       a post, in every language
src/pages/changelog/index.astro      the changelog
src/pages/changelog/[...slug].astro  a single release
src/pages/sitemap.xml.ts             /sitemap.xml from the content API
src/pages/robots.txt.ts              robots.txt
src/pages/404.astro                  404 page
src/styles/global.css                the Kestrel layout, light and dark
src/styles/prose.css                 styles for the API's html
deploy-hook/worker.js                verifies the webhook and calls the build hook
deploy-hook/wrangler.jsonc           Worker config, secrets set with wrangler
```
