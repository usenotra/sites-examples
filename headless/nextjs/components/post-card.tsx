import Link from "next/link";
import type { SiteContentEntrySummary } from "@usenotra/sdk/sites";

import { formatDate, pathOf } from "@/lib/notra";

export function PostCard({ entry }: { entry: SiteContentEntrySummary }) {
  return (
    <article className="card">
      <Link href={pathOf(entry.url)} className="card-link">
        <div className="card-cover">
          {entry.image ? (
            <img src={entry.image.url} alt={entry.image.alt ?? ""} loading="lazy" />
          ) : (
            <span aria-hidden="true">{entry.title.slice(0, 1)}</span>
          )}
        </div>
        <div className="card-body">
          <p className="meta">
            <time dateTime={entry.publishedAt}>{formatDate(entry.publishedAt)}</time>
            <span aria-hidden="true">·</span>
            <span>{entry.readingTimeMinutes} min read</span>
          </p>
          <h2>{entry.title}</h2>
          {entry.excerpt && <p className="excerpt">{entry.excerpt}</p>}
          {entry.authors.length > 0 && (
            <p className="card-authors">{entry.authors.map((author) => author.name).join(", ")}</p>
          )}
        </div>
      </Link>
    </article>
  );
}
