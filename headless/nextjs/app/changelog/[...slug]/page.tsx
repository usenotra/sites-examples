import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { entryJsonLd, entryMetadata } from "@usenotra/sdk/sites";

import { EntryBody } from "@/components/entry-body";
import { formatDate, notra } from "@/lib/notra";

type Props = { params: Promise<{ slug: string[] }> };

// Nothing is rendered at build time. Each page renders on its first visit,
// then is cached like the fetches inside it until the "notra" tag expires.
export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const entry = await notra.entryAt("changelog", (await params).slug);
  return entry ? entryMetadata(entry) : {};
}

export default async function Release({ params }: Props) {
  const entry = await notra.entryAt("changelog", (await params).slug);
  if (!entry) {
    notFound();
  }
  return (
    <article className="post" lang={entry.locale}>
      <header className="post-header">
        <Link className="back" href="/changelog">
          ← Changelog
        </Link>
        <p className="meta">
          <time dateTime={entry.publishedAt}>{formatDate(entry.publishedAt)}</time>
          {entry.version && <span className="version">{entry.version}</span>}
        </p>
        <h1>{entry.title}</h1>
      </header>
      <EntryBody html={entry.html} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: entryJsonLd(entry) }} />
    </article>
  );
}
