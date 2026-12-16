import { NOTRA_CONTENT_KEY, NOTRA_SITE_ORIGIN } from "astro:env/server";
import { NotraSiteContent, type SiteContentArea, type SiteContentEntry } from "@usenotra/sdk/sites";

export const notra = new NotraSiteContent({ site: NOTRA_SITE_ORIGIN, key: NOTRA_CONTENT_KEY });

export const PAGE_SIZE = 6;

// The build reads each list once and shares it between pages, so a build
// makes one request per entry plus a handful for the lists.
const lists = new Map<string, Promise<unknown>>();
function once<T>(key: string, load: () => Promise<T>): Promise<T> {
  if (!lists.has(key)) {
    lists.set(key, load());
  }
  return lists.get(key) as Promise<T>;
}

async function collect<T>(items: AsyncIterable<T>): Promise<T[]> {
  const all: T[] = [];
  for await (const item of items) {
    all.push(item);
  }
  return all;
}

export const site = () => once("site", () => notra.site());
export const tags = () => once("tags", () => notra.tags("blog"));

// Every listed entry of a section in one language, with its html.
export function allEntries(area: SiteContentArea, locale?: string): Promise<SiteContentEntry[]> {
  return once(`entries:${area}:${locale ?? ""}`, async () => {
    const summaries = await collect(notra.allEntries(area, { locale }));
    const entries = await Promise.all(summaries.map((summary) => notra.entry(area, summary.slug, { locale })));
    return entries.filter((entry) => entry !== null);
  });
}

// Each section with its URL prefix: "" for the site's language, "de/" for a translation.
export async function sections(area: SiteContentArea) {
  const { sections } = await site();
  return sections
    .filter((section) => section.area === area)
    .map((section) => ({
      locale: section.default ? undefined : section.locale,
      prefix: section.default ? "" : `${section.locale.toLowerCase()}/`,
    }));
}

// Entry URLs are absolute and on the frontend address, with the same paths
// as the hosted site. Link to their path so a preview deploy links to itself.
export function pathOf(url: string): string {
  return new URL(url).pathname;
}

export function formatDate(date: string): string {
  return new Intl.DateTimeFormat("en", { dateStyle: "long", timeZone: "UTC" }).format(new Date(date));
}
