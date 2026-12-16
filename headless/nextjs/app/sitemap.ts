import type { MetadataRoute } from "next";

import { notra, SITE_URL } from "@/lib/notra";

// Notra lists every listed, indexable post and release in every language,
// with URLs on the frontend address. Add your own pages around them.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const urls = await notra.sitemap();
  return [
    { url: `${SITE_URL}/blog` },
    { url: `${SITE_URL}/changelog` },
    ...urls.map(({ url, lastModified }) => ({ url, lastModified })),
  ];
}
