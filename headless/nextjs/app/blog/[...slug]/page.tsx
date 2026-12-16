import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { entryJsonLd, entryMetadata } from "@usenotra/sdk/sites";

import { EntryBody } from "@/components/entry-body";
import { formatDate, notra, pathOf } from "@/lib/notra";

type Props = { params: Promise<{ slug: string[] }> };

// Nothing is rendered at build time. Each page renders on its first visit,
// then is cached like the fetches inside it until the "notra" tag expires.
export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const entry = await notra.entryAt("blog", (await params).slug);
  return entry ? entryMetadata(entry) : {};
}

export default async function Post({ params }: Props) {
  const entry = await notra.entryAt("blog", (await params).slug);
  if (!entry) {
    notFound();
  }
  return (
    <article className="post" lang={entry.locale}>
      <header className="post-header">
        <Link className="back" href="/blog">
          ← All posts
        </Link>
        {entry.tags.length > 0 && (
          <p className="post-tags">
            {entry.tags.map((tag) => (
              <Link key={tag.slug} href={`/blog/tags/${tag.slug}`}>
                {tag.name}
              </Link>
            ))}
          </p>
        )}
        <h1>{entry.title}</h1>
        {entry.description && <p className="lead">{entry.description}</p>}
        <div className="byline">
          {entry.authors.length > 0 && (
            <ul className="authors">
              {entry.authors.map((author) => (
                <li key={author.id ?? author.name}>
                  {author.avatarUrl ? (
                    <img className="avatar" src={author.avatarUrl} alt="" />
                  ) : (
                    <span className="avatar avatar-initial">{author.name.slice(0, 1)}</span>
                  )}
                  {author.id ? <Link href={`/blog/author/${author.id}`}>{author.name}</Link> : <span>{author.name}</span>}
                </li>
              ))}
            </ul>
          )}
          <p className="meta">
            <time dateTime={entry.publishedAt}>{formatDate(entry.publishedAt)}</time>
            {entry.updatedAt && <> · Updated {formatDate(entry.updatedAt)}</>}
            <span aria-hidden="true"> · </span>
            {entry.readingTimeMinutes} min read
          </p>
        </div>
      </header>

      {entry.image && <img className="cover" src={entry.image.url} alt={entry.image.alt ?? ""} />}

      <div className="post-layout">
        <EntryBody html={entry.html} />
        {entry.headings.length > 1 && (
          <aside className="toc" aria-label="On this page">
            <p>On this page</p>
            <ul>
              {entry.headings.map((heading) => (
                <li key={heading.id} className={heading.depth === 3 ? "toc-sub" : undefined}>
                  <a href={`#${heading.id}`}>{heading.text}</a>
                </li>
              ))}
            </ul>
          </aside>
        )}
      </div>

      {entry.alternates.length > 0 && (
        <p className="alternates">
          Also in:{" "}
          {entry.alternates.map((alternate) => (
            <Link key={alternate.locale} href={pathOf(alternate.url)} hrefLang={alternate.locale}>
              {new Intl.DisplayNames(["en"], { type: "language" }).of(alternate.locale) ?? alternate.locale}
            </Link>
          ))}
        </p>
      )}

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: entryJsonLd(entry) }} />
    </article>
  );
}
