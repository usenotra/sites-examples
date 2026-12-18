# Headless Next.js

Loomwell's blog and changelog, a Next.js App Router app that reads a headless Notra site through the content API and renders every page itself. Pages are cached with ISR and refresh the moment you publish, through the signed `site.content.published` webhook.

```text
www.loomwell.app/blog/*       this app ──► https://loomwell-headless.notra.site/_notra/api/v1/blog/...
www.loomwell.app/changelog/*  this app ──► https://loomwell-headless.notra.site/_notra/api/v1/changelog/...
www.loomwell.app/api/notra    ◄── site.content.published webhook from Notra
```

**Live demo:** [notra-headless-nextjs.vercel.app](https://notra-headless-nextjs.vercel.app/blog), reading Notra's own Acme demo site.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fusenotra%2Fsites-examples%2Ftree%2Fmain%2Fheadless%2Fnextjs&env=NOTRA_SITE_ORIGIN,NOTRA_CONTENT_KEY,NOTRA_WEBHOOK_SECRET,SITE_URL&envDescription=Your%20site%27s%20Notra%20address%2C%20a%20publishable%20key%2C%20the%20webhook%20secret%20and%20this%20app%27s%20URL&envLink=https%3A%2F%2Fgithub.com%2Fusenotra%2Fsites-examples%2Ftree%2Fmain%2Fheadless%2Fnextjs%23environment-variables)

## The code you write

```ts
// lib/notra.ts
import { NotraSiteContent } from "@usenotra/sdk/sites";

export const notra = new NotraSiteContent({
  site: process.env.NOTRA_SITE_ORIGIN,
  key: process.env.NOTRA_CONTENT_KEY,
  init: { next: { revalidate: 60, tags: ["notra"] } },
});
```

```tsx
// app/blog/[...slug]/page.tsx
import { entryMetadata } from "@usenotra/sdk/sites";
import { notFound } from "next/navigation";
import { notra } from "@/lib/notra";

export async function generateMetadata({ params }) {
  const entry = await notra.entryAt("blog", (await params).slug);
  return entry ? entryMetadata(entry) : {};
}

export default async function Post({ params }) {
  const entry = await notra.entryAt("blog", (await params).slug);
  if (!entry) notFound();
  return <article dangerouslySetInnerHTML={{ __html: entry.html }} />;
}
```

Everything else in this folder is layout and styling. Needs `@usenotra/sdk` 2.5.0 or later, the first version with `@usenotra/sdk/sites`.

**Docs:** [Headless quickstart](https://usenotra.com/docs/sites/headless/quickstart) · [Update on publish](https://usenotra.com/docs/sites/headless/webhooks) · [Frontend and redirects](https://usenotra.com/docs/sites/headless/frontend)

## Run it locally

1. In Notra, open your site, go to **Settings → Headless**, turn on **Content API** and create a key.
2. Set **Frontend address** to `http://localhost:3000` while you build, so every entry `url` and canonical link points here.
3. Then:

```bash
cp .env.example .env.local   # fill in NOTRA_SITE_ORIGIN and NOTRA_CONTENT_KEY
bun install
bun run dev
```

Open http://localhost:3000/blog. `next build` already reads your posts, so set `.env.local` before you build.

## How it works

- **[`lib/notra.ts`](./lib/notra.ts)** creates one `NotraSiteContent` client with `init: { next: { revalidate: 60, tags: ["notra"] } }`. Every request the SDK makes is cached by Next.js for 60 seconds and tagged `notra`.
- **Pages render on demand and stay cached.** `/blog` and `/changelog` are prerendered at build time. Posts, releases, tag, author and page routes return an empty `generateStaticParams`, so each renders on its first visit and is cached like the requests inside it.
- **[`app/api/notra/route.ts`](./app/api/notra/route.ts)** receives the webhook, checks it with `verifyWebhook` and calls `revalidateTag("notra", { expire: 0 })`. The next request for any page, list or the sitemap fetches fresh content. It's the handler from the [webhook docs](https://usenotra.com/docs/sites/headless/webhooks#handle-it-in-next-js), unchanged. It expires the whole tag, because a new post also changes the index, tag pages, author pages, the changelog and the sitemap.
- **Posts** live in [`app/blog/[...slug]/page.tsx`](./app/blog/[...slug]/page.tsx). Slugs are file paths like `2026/launch`, so the route is a catch-all, and a translation lives below its language, like `/blog/de/2026/launch` (`notra.entryAt`). Each post shows its tags, authors with avatars and author pages, date, reading time, cover image and a table of contents from `entry.headings`.
- **Lists** paginate with `/blog/page/2`, filter by tag at `/blog/tags/<slug>` and by author at `/blog/author/<id>`. The changelog shows each release in full.
- **AI agents**: [`proxy.ts`](./proxy.ts) uses `createSiteAgentProxy` so `/blog/llms.txt`, `/blog/launch.md`, agent search and `Accept: text/markdown` requests get the Notra site's Markdown, like on a hosted site. Browsers never reach it. See [Serve AI agents from your frontend](https://usenotra.com/docs/sites/headless/frontend#serve-ai-agents-from-your-frontend).
- **Errors**: [`app/error.tsx`](./app/error.tsx) offers **Try again**, which calls `retry()` (Next.js 16.3 and later) to fetch the page again from the server. `reset()` would only re-render what the browser already has. A missing post or page calls `notFound()` and renders [`app/not-found.tsx`](./app/not-found.tsx).

### Keep Cache Components off

`create-next-app` 16.5 and later turns on `cacheComponents` by default. With it on, `fetch`'s `next: { revalidate, tags }` no longer caches, so every page calls the content API on every request and the webhook has nothing to expire. [`next.config.ts`](./next.config.ts) leaves it off. In your own app, remove `cacheComponents` and `partialPrefetching` from `next.config.ts`, or create the app with `--no-cache-components`.

### Canonical URLs and your frontend address

Set **Frontend address** in Notra to this app's origin, like `https://www.loomwell.app`. Notra then writes every `entry.url`, `entry.alternates[].url`, `seo.canonicalUrl`, JSON-LD URL and sitemap URL on that origin, with the same paths as on the hosted site. So this app:

- renders posts under the same paths, `/blog/<slug>` and `/changelog/<slug>`,
- turns the entry's SEO into Next.js metadata with `entryMetadata` (canonical link, `hreflang` for every translation, Open Graph, `robots`), and prints its schema.org data with `entryJsonLd`,
- links to `new URL(entry.url).pathname`, so links also work on a preview deployment,
- serves `/sitemap.xml` from `notra.sitemap()` ([`app/sitemap.ts`](./app/sitemap.ts)), because your Notra site doesn't serve a site-wide sitemap once a frontend address is set.

`SITE_URL` is only used for the canonical link of list pages, the sitemap's own pages and `robots.txt`. Keep it the same origin as **Frontend address**.

Images keep loading from your Notra site with absolute URLs. Once your frontend is live, you can turn **Hosted pages** off so readers of the old Notra pages are redirected here.

### Styling the content

The API's `html` is the rendered Markdown with no CSS or scripts. [`app/prose.css`](./app/prose.css) styles it inside `.prose`: headings, lists, tables, quotes, code blocks with their light and dark Shiki colors, figures, videos and embeds, and the built-in components (callouts, tabs, steps, cards, accordions, code groups, badges and changelog updates). It follows `prefers-color-scheme`. [`components/tabs-enhancer.tsx`](./components/tabs-enhancer.tsx) turns `<Tabs>` into real tabs. Without JavaScript every tab shows under its title.

## Refresh on publish

1. In Notra, open **Settings → Webhooks**, add `https://www.yourdomain.com/api/notra` and pick `site.content.published`.
2. Copy the signing secret it shows once and set it as `NOTRA_WEBHOOK_SECRET`.

The route answers `401` to a request with a wrong or missing signature, a timestamp more than five minutes off, or when `NOTRA_WEBHOOK_SECRET` isn't set, and `204` once it has expired the tag. Delivery is at least once, and expiring the tag twice is harmless, so it needs no deduplication.

## Deploy

**Vercel:** import the folder (framework preset Next.js, root directory `headless/nextjs` if you deploy from this repository), add the four environment variables and deploy. Then set **Frontend address** in Notra to your domain and subscribe the webhook.

**Anywhere else:** `bun run build && bun run start` on any Node.js host. On-demand revalidation needs one server or a shared cache handler, so with several instances, configure a [custom cache handler](https://nextjs.org/docs/app/guides/self-hosting#caching-and-isr).

## Environment variables

| Name | Default | What it is |
| --- | --- | --- |
| `NOTRA_SITE_ORIGIN` | `https://loomwell-headless.notra.site` | The site's Notra address. The **API address** under **Headless** shows it |
| `NOTRA_CONTENT_KEY` | none | A publishable `npk_` key from **Headless → Keys**. Needed at build time too |
| `NOTRA_WEBHOOK_SECRET` | none | The `whsec_` signing secret of your `site.content.published` webhook |
| `SITE_URL` | `http://localhost:3000` | This app's public origin, the same as **Frontend address** |

## Files

```text
lib/notra.ts                         the SDK client, cached and tagged "notra"
app/api/notra/route.ts               verifies the webhook and expires the "notra" tag
app/blog/page.tsx                    the blog index
app/blog/page/[page]/page.tsx        older posts
app/blog/tags/[tag]/page.tsx         posts with a tag
app/blog/author/[author]/page.tsx    posts by an author
app/blog/[...slug]/page.tsx          a post, with JSON-LD and a table of contents
app/changelog/page.tsx               the changelog, each release in full
app/changelog/page/[page]/page.tsx   older releases
app/changelog/[...slug]/page.tsx     a single release
app/changelog/releases.tsx           the release list
app/sitemap.ts                       /sitemap.xml from the content API
app/robots.ts                        robots.txt
app/error.tsx                        error boundary with retry()
app/not-found.tsx                    404 page
app/globals.css                      the Loomwell layout, light and dark
app/prose.css                        styles for the API's html
components/                          cards, pagination, tags, JSON-LD and the tabs script
next.config.ts                       no cacheComponents, see above
```
