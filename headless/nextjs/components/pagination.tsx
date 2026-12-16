import Link from "next/link";
import type { SiteContentPagination } from "@usenotra/sdk/sites";

// Page 1 lives at `base`, the rest at `${base}/page/2` and so on.
export function Pagination({ base, pagination }: { base: string; pagination: SiteContentPagination }) {
  if (pagination.totalPages <= 1) {
    return null;
  }
  const href = (page: number) => (page === 1 ? base : `${base}/page/${page}`);
  return (
    <nav className="pagination" aria-label="Pagination">
      {pagination.previousPage ? (
        <Link href={href(pagination.previousPage)} rel="prev">
          ← Newer
        </Link>
      ) : (
        <span />
      )}
      <span className="meta">
        Page {pagination.currentPage} of {pagination.totalPages}
      </span>
      {pagination.nextPage ? (
        <Link href={href(pagination.nextPage)} rel="next">
          Older →
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}
