import type { Metadata } from "next";
import type { SiteContentEntry } from "@usenotra/sdk/sites";

// Notra computes the SEO values for each entry, including the canonical URL
// on your frontend address, so the page only maps them onto Next.js metadata.
export function entryMetadata(entry: SiteContentEntry): Metadata {
  const image = entry.seo.image ?? entry.image;
  return {
    title: { absolute: entry.seo.title },
    description: entry.seo.description,
    robots: entry.seo.robots,
    alternates: {
      canonical: entry.seo.canonicalUrl,
      languages: Object.fromEntries([
        [entry.locale, entry.url],
        ...entry.alternates.map((alternate) => [alternate.locale, alternate.url]),
      ]),
    },
    openGraph: {
      type: entry.seo.openGraphType === "article" ? "article" : "website",
      url: entry.seo.canonicalUrl,
      title: entry.seo.title,
      description: entry.seo.description ?? undefined,
      publishedTime: entry.publishedAt,
      modifiedTime: entry.updatedAt ?? undefined,
      images: image ? [{ url: image.url, alt: image.alt ?? undefined }] : undefined,
    },
    twitter: { card: image ? "summary_large_image" : "summary" },
  };
}
