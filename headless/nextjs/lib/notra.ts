import { NotraSiteContent } from "@usenotra/sdk/sites";

export const NOTRA_SITE = process.env.NOTRA_SITE_ORIGIN || "https://loomwell-headless.notra.site";

// Every response is cached for 60 seconds and tagged "notra", so
// app/api/notra/route.ts can expire all of it when you publish.
export const notra = new NotraSiteContent({
  site: NOTRA_SITE,
  key: process.env.NOTRA_CONTENT_KEY,
  init: { next: { revalidate: 60, tags: ["notra"] } },
});

// This app's own address. Set the same origin as Frontend address in Notra,
// so entry.url, seo.canonicalUrl and the sitemap point here.
export const SITE_URL = (process.env.SITE_URL || "http://localhost:3000").replace(/\/+$/, "");

export const PAGE_SIZE = 6;

// Entry URLs are absolute and on the frontend address, with the same paths as
// the hosted site. Link to their path so links also work on a preview deploy.
export function pathOf(url: string): string {
  return new URL(url).pathname;
}

export function formatDate(date: string): string {
  return new Intl.DateTimeFormat("en", { dateStyle: "long", timeZone: "UTC" }).format(new Date(date));
}

export function pageNumber(value: string): number | null {
  const page = Number(value);
  return Number.isInteger(page) && page >= 2 && page <= 1000 ? page : null;
}
