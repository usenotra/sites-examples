import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { BlogList } from "@/components/blog-list";
import { notra } from "@/lib/notra";

type Props = { params: Promise<{ author: string }> };

// Nothing is rendered at build time. Each page renders on its first visit,
// then is cached like the fetches inside it until the "notra" tag expires.
export async function generateStaticParams() {
  return [];
}

// Authors from blog.json have an id. Inline bylines have none and no page.
async function getAuthor(id: string) {
  const authors = await notra.authors();
  return authors.find((author) => author.id === decodeURIComponent(id)) ?? null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const author = await getAuthor((await params).author);
  return author
    ? { title: author.name, description: author.bio, alternates: { canonical: `/blog/author/${author.id}` } }
    : {};
}

export default async function AuthorPage({ params }: Props) {
  const author = await getAuthor((await params).author);
  if (!author?.id) {
    notFound();
  }
  const { entries, pagination } = await notra.entries("blog", { author: author.id, limit: 100 });
  return (
    <>
      <section className="intro author-intro">
        {author.avatarUrl && <img className="avatar avatar-lg" src={author.avatarUrl} alt="" />}
        <div>
          <p className="eyebrow">{author.title ?? "Author"}</p>
          <h1>{author.name}</h1>
          {author.bio && <p className="lead">{author.bio}</p>}
          {author.links.length > 0 && (
            <p className="links">
              {author.links.map((link) => (
                <a key={link} href={link} rel="me noopener">
                  {new URL(link).hostname.replace(/^www\./, "")}
                </a>
              ))}
            </p>
          )}
        </div>
      </section>
      <BlogList entries={entries} pagination={pagination} base={`/blog/author/${author.id}`} />
    </>
  );
}
