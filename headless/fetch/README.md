# Headless with fetch

Halyard's blog and changelog with no SDK and no framework: every route of the content API as a `curl` call, and one HTML page with about 60 lines of JavaScript that lists entries and renders a post straight from the browser.

```text
browser ── fetch + publishable key ──► https://halyard-headless.notra.site/_notra/api/v1/...
```

**Live demo:** [notra-headless-fetch.vercel.app](https://notra-headless-fetch.vercel.app/blog), reading Notra's own Acme demo site. The demo forwards its requests through a tiny server function so the demo key isn't in the page; your own copy can call the API straight from the browser as below.

## The code you write

```js
const response = await fetch("https://acme.notra.site/_notra/api/v1/blog/entries?limit=10", {
  headers: { Authorization: `Bearer ${NOTRA_CONTENT_KEY}` },
});
const { entries } = await response.json();
```

No package to install. The [TypeScript SDK](../nextjs) (`@usenotra/sdk` 2.5.0 or later) wraps the same routes if you prefer it.

**Docs:** [Content API reference](https://usenotra.com/docs/sites/reference/content-api) · [Caching, errors and limits](https://usenotra.com/docs/sites/headless/caching)

## Run it locally

1. In Notra, open your site, go to **Settings → Headless**, turn on **Content API** and create a key.
2. Set **Frontend address** to `http://localhost:8080`, so every entry `url` and canonical link points here.
3. Put your site's address and key at the top of [`app.js`](./app.js), then:

```bash
node server.js
```

Open http://localhost:8080/blog. Node.js 22 or later, no `npm install`.

## Every route with curl

Set your site's address and key once. The **API address** under **Headless** shows the address with a copy button.

```bash
SITE=https://halyard-headless.notra.site
export NOTRA_CONTENT_KEY=npk_...
```

```bash
# The site: name, languages, frontend address, live deployment and each section
curl "$SITE/_notra/api/v1/site" -H "Authorization: Bearer $NOTRA_CONTENT_KEY"

# Blog posts, featured first, then newest. page 1-1000, limit 1-100 (default 20)
curl "$SITE/_notra/api/v1/blog/entries?page=1&limit=10" -H "Authorization: Bearer $NOTRA_CONTENT_KEY"

# Filter by tag slug, author id, featured or language
curl "$SITE/_notra/api/v1/blog/entries?tag=product" -H "Authorization: Bearer $NOTRA_CONTENT_KEY"
curl "$SITE/_notra/api/v1/blog/entries?author=marit" -H "Authorization: Bearer $NOTRA_CONTENT_KEY"
curl "$SITE/_notra/api/v1/blog/entries?featured=true" -H "Authorization: Bearer $NOTRA_CONTENT_KEY"
curl "$SITE/_notra/api/v1/blog/entries?locale=de" -H "Authorization: Bearer $NOTRA_CONTENT_KEY"

# One post with html, markdown, headings, alternates and seo. Slugs can contain "/"
curl "$SITE/_notra/api/v1/blog/entries/2026/launch" -H "Authorization: Bearer $NOTRA_CONTENT_KEY"
curl "$SITE/_notra/api/v1/blog/entries/2026/launch?locale=de" -H "Authorization: Bearer $NOTRA_CONTENT_KEY"

# Changelog releases, newest first, and one release
curl "$SITE/_notra/api/v1/changelog/entries" -H "Authorization: Bearer $NOTRA_CONTENT_KEY"
curl "$SITE/_notra/api/v1/changelog/entries/2026-11-05-v2-2-0" -H "Authorization: Bearer $NOTRA_CONTENT_KEY"

# Tags with a count each, most used first
curl "$SITE/_notra/api/v1/blog/tags" -H "Authorization: Bearer $NOTRA_CONTENT_KEY"
curl "$SITE/_notra/api/v1/changelog/tags" -H "Authorization: Bearer $NOTRA_CONTENT_KEY"

# Authors with a count each
curl "$SITE/_notra/api/v1/authors" -H "Authorization: Bearer $NOTRA_CONTENT_KEY"

# Every listed, indexable URL on your frontend address, for your sitemap
curl "$SITE/_notra/api/v1/sitemap" -H "Authorization: Bearer $NOTRA_CONTENT_KEY"
```

Revalidate with the `ETag` of an earlier response. While nothing changed, the API answers `304 Not Modified` with no body:

```bash
curl -i "$SITE/_notra/api/v1/blog/entries" -H "Authorization: Bearer $NOTRA_CONTENT_KEY" \
  -H 'If-None-Match: "c-1f41fec8a219b081e2b82f30ca890736"'
```

A client that can't set headers can send the key as `?key=npk_...` instead. The header wins when you send both. Errors are JSON with a stable `code`, like `{"error":{"code":"not_found","message":"..."}}`. Branch on `code`, not on `message`.

## How it works

[`index.html`](./index.html) loads [`app.js`](./app.js), which reads the path and renders one of four views: the blog list, the changelog list, a post or a release.

- **Is a key in the browser safe?** Yes. Keys starting with `npk_` are publishable: they only read what's already public on your site, and the API allows every origin (`Access-Control-Allow-Origin: *`). A Notra API key is a different thing that can change your workspace. Never put one in a browser.
- **Header, not `?key=`.** `app.js` sends `Authorization: Bearer`, which keeps the key out of URLs and server logs. The browser makes one preflight request per route first, which needs no key and is cached for a day.
- **Rate limit.** 600 requests a minute per key and visitor address. Each reader counts on their own, so one reader can't use up another's budget.
- **Caching.** Responses carry `Cache-Control: private, no-cache` and an `ETag`. `get()` keeps the last body and its `ETag` in `localStorage` and sends `If-None-Match`, so an unchanged page costs a bodyless `304`. If a request fails, it shows the last copy. That's the [strategy the docs recommend](https://usenotra.com/docs/sites/headless/caching#pick-a-caching-strategy) for single-page apps.
- **Links.** Entry URLs are absolute and on your frontend address. `app.js` links to their path and handles clicks with `history.pushState`. [`server.js`](./server.js) answers every `/blog` and `/changelog` path with `index.html`, so a shared link or a reload opens the right post.
- **Canonical.** Each post sets `<link rel="canonical">` to `seo.canonicalUrl` and the title to `seo.title`.

### When to render on a server instead

Search engines see what `app.js` renders only once they run JavaScript, and the page has no Open Graph tags for link previews. For a public blog that should rank, render on a server, like the [Next.js](../nextjs) or [Astro](../astro) example. This one fits an app, a widget, a help panel or a changelog inside your product.

### Styling the content

The API's `html` is the rendered Markdown with no CSS or scripts. [`prose.css`](./prose.css) styles it inside `.prose`: headings, lists, tables, quotes, code blocks with their light and dark Shiki colors, figures, videos and embeds, and the built-in components (callouts, tabs, steps, cards, accordions, code groups, badges and changelog updates). It follows `prefers-color-scheme`. Without a script, `<Tabs>` shows every tab under its title.

`app.js` inserts `entry.html` as is. It comes from your own repository and has no scripts, but if other people can write posts on your site, add a sanitizer like DOMPurify.

## Deploy

Copy the files to any static host that can answer every `/blog/*` and `/changelog/*` path with `index.html`:

- **Netlify:** a `_redirects` file with `/blog/* /index.html 200` and `/changelog/* /index.html 200`.
- **Vercel:** `"rewrites": [{ "source": "/(blog|changelog)/:path*", "destination": "/index.html" }]` in `vercel.json`.
- **Cloudflare Pages:** single-page app routing is on by default when there's no `404.html`.

Or run `node server.js` with `HOST=0.0.0.0 PORT=8080` on any Node.js host. Then set **Frontend address** in Notra to your domain.

## Environment variables

None. The site address and the publishable key are constants at the top of [`app.js`](./app.js), because the browser reads them. `server.js` reads `PORT` (default `8080`) and `HOST` (default `127.0.0.1`).

## Files

```text
index.html    the page
app.js        fetches from the content API and renders the list and the post
server.js     serves index.html for every /blog and /changelog path
style.css     the Halyard layout, light and dark
prose.css     styles for the API's html
logo.svg      logo and favicon
```
