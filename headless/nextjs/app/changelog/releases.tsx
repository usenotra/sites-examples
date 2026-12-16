import Link from "next/link";
import type { SiteContentEntrySummary, SiteContentPagination } from "@usenotra/sdk/sites";

import { EntryBody } from "@/components/entry-body";
import { Pagination } from "@/components/pagination";
import { formatDate, notra, pathOf } from "@/lib/notra";

// The list route has no `html`, so each release on the page is fetched once.
// They're cached and tagged like every other request.
export async function Releases({
  entries,
  pagination,
}: {
  entries: SiteContentEntrySummary[];
  pagination: SiteContentPagination;
}) {
  const releases = await Promise.all(entries.map((entry) => notra.entry("changelog", entry.slug)));
  return (
    <>
      <ol className="releases">
        {releases.map(
          (release) =>
            release && (
              <li key={release.slug} id={release.slug} className="release">
                <div className="release-meta">
                  <time dateTime={release.publishedAt}>{formatDate(release.publishedAt)}</time>
                  {release.version && <span className="version">{release.version}</span>}
                </div>
                <div className="release-body">
                  <p className="release-tags">
                    {release.tags.map((tag) => (
                      <span key={tag.slug} className={`pill pill-${tag.slug}`}>
                        {tag.name}
                      </span>
                    ))}
                  </p>
                  <h2>
                    <Link href={pathOf(release.url)}>{release.title}</Link>
                  </h2>
                  <EntryBody html={release.html} />
                </div>
              </li>
            ),
        )}
      </ol>
      <Pagination base="/changelog" pagination={pagination} />
    </>
  );
}
