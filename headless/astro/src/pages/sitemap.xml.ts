import type { APIRoute } from "astro";
import { notra } from "../lib/notra";

// Notra lists every listed, indexable post and release with its URL on your
// frontend address. Your own pages go in front of them.
export const GET: APIRoute = async ({ site }) => {
  const urls = await notra.sitemap();
  const escape = (value: string) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;");
  const entries = [
    { url: new URL("/blog", site).href, lastModified: undefined as string | undefined },
    { url: new URL("/changelog", site).href, lastModified: undefined },
    ...urls,
  ];
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
  .map(({ url, lastModified }) => `  <url><loc>${escape(url)}</loc>${lastModified ? `<lastmod>${lastModified}</lastmod>` : ""}</url>`)
  .join("\n")}
</urlset>
`;
  return new Response(body, { headers: { "Content-Type": "application/xml" } });
};
