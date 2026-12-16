// Receives Notra's site.content.published webhook, checks its signature and
// starts a rebuild of the static site through your host's build hook.
// Uses only Web Crypto, so the same code runs in a Cloudflare Worker, a
// Vercel or Netlify function, Deno or Bun.

const encoder = new TextEncoder();

async function verified(request, body, env) {
  const header = (name) => request.headers.get(`x-notra-${name}`) ?? "";
  const timestamp = Number(header("timestamp"));
  if (!timestamp || Math.abs(Date.now() / 1000 - timestamp) > 300) {
    return false;
  }
  const secret = decodeBase64((env.NOTRA_WEBHOOK_SECRET ?? "").replace(/^whsec_/, ""));
  // Without the real secret, anyone could sign with an empty key.
  if (!secret || secret.length !== 32) {
    return false;
  }
  const signature = header("signature");
  const received = signature.startsWith("v1,") ? decodeBase64(signature.slice(3)) : null;
  if (!received) {
    return false;
  }
  const key = await crypto.subtle.importKey("raw", secret, { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
  const message = `${header("event-id")}.${header("delivery-id")}.${timestamp}.${body}`;
  // subtle.verify compares in constant time.
  return crypto.subtle.verify("HMAC", key, received, encoder.encode(message));
}

function decodeBase64(value) {
  try {
    return Uint8Array.from(atob(value), (char) => char.charCodeAt(0));
  } catch {
    return null;
  }
}

export default {
  async fetch(request, env) {
    if (request.method !== "POST") {
      return new Response(null, { status: 405, headers: { Allow: "POST" } });
    }
    const body = await request.text();
    if (!(await verified(request, body, env))) {
      return new Response(null, { status: 401 });
    }
    const event = JSON.parse(body);
    if (event.type !== "site.content.published") {
      return new Response(null, { status: 204 });
    }
    // Vercel, Netlify and Cloudflare Pages build hooks all take an empty POST.
    const build = await fetch(env.BUILD_HOOK_URL, { method: "POST" });
    if (!build.ok) {
      // A 5xx makes Notra retry the delivery later.
      return new Response(null, { status: 502 });
    }
    return new Response(null, { status: 202 });
  },
};
