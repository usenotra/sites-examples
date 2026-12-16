import type { SiteContentArea } from "@usenotra/sdk/sites";

import { notra } from "@/lib/notra";

// Slugs are file paths, like "2026/launch", so posts use a catch-all route.
// A translation lives below its language, like /blog/de/2026/launch.
export async function getEntry(area: SiteContentArea, slug: string[]) {
  const parts = slug.map((part) => decodeURIComponent(part));
  if (parts.some((part) => part === "." || part === ".." || part === "")) {
    return null;
  }
  const { sections } = await notra.site();
  const translation = sections.find(
    (section) => section.area === area && !section.default && section.locale.toLowerCase() === parts[0]!.toLowerCase(),
  );
  if (translation && parts.length > 1) {
    return notra.entry(area, parts.slice(1).join("/"), { locale: translation.locale });
  }
  return notra.entry(area, parts.join("/"));
}
