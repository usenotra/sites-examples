// Receives Notra's site.content.published webhook, checks its signature and
// starts a rebuild of the static site through your host's build hook.
// verifyWebhook uses only Web Crypto, so the same code runs in a Cloudflare
// Worker, a Vercel or Netlify function, Deno or Bun.
import { verifyWebhook } from "@usenotra/sdk/sites";

export default {
  async fetch(request, env) {
    if (request.method !== "POST") {
      return new Response(null, { status: 405, headers: { Allow: "POST" } });
    }
    const event = await verifyWebhook(request, env.NOTRA_WEBHOOK_SECRET);
    if (!event) {
      return new Response(null, { status: 401 });
    }
    if (event.type !== "site.content.published") {
      return new Response(null, { status: 204 });
    }
    // Vercel, Netlify and Cloudflare Pages build hooks all take an empty POST.
    const build = await fetch(env.BUILD_HOOK_URL, { method: "POST" });
    // A 5xx makes Notra retry the delivery later.
    return new Response(null, { status: build.ok ? 202 : 502 });
  },
};
