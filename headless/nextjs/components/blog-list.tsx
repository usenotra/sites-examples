import type { SiteContentEntrySummary, SiteContentPagination } from "@usenotra/sdk/sites";

import { Pagination } from "@/components/pagination";
import { PostCard } from "@/components/post-card";

export function BlogList({
  entries,
  pagination,
  base,
}: {
  entries: SiteContentEntrySummary[];
  pagination: SiteContentPagination;
  base: string;
}) {
  if (entries.length === 0) {
    return <p className="empty">No posts here yet.</p>;
  }
  return (
    <>
      <div className="grid">
        {entries.map((entry, index) => (
          <PostCard
            key={`${entry.locale}:${entry.slug}`}
            entry={entry}
            featured={index === 0 && pagination.currentPage === 1}
          />
        ))}
      </div>
      <Pagination base={base} pagination={pagination} />
    </>
  );
}
