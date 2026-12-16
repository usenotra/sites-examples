import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { BlogList } from "@/components/blog-list";
import { TagBar } from "@/components/tag-bar";
import { notra } from "@/lib/notra";

type Props = { params: Promise<{ tag: string }> };

// Nothing is rendered at build time. Each page renders on its first visit,
// then is cached like the fetches inside it until the "notra" tag expires.
export async function generateStaticParams() {
  return [];
}

async function getTag(slug: string) {
  const tags = await notra.tags("blog");
  return tags.find((tag) => tag.slug === decodeURIComponent(slug).toLowerCase()) ?? null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const tag = await getTag((await params).tag);
  return tag ? { title: `Posts tagged ${tag.name}`, alternates: { canonical: `/blog/tags/${tag.slug}` } } : {};
}

export default async function TagPage({ params }: Props) {
  const tag = await getTag((await params).tag);
  if (!tag) {
    notFound();
  }
  // A tag rarely has more than 100 posts, the API's largest page.
  const { entries, pagination } = await notra.entries("blog", { tag: tag.slug, limit: 100 });
  return (
    <>
      <section className="intro">
        <p className="eyebrow">Tag</p>
        <h1>{tag.name}</h1>
        <p className="lead">
          {tag.count} {tag.count === 1 ? "post" : "posts"}
        </p>
      </section>
      <TagBar active={tag.slug} />
      <BlogList entries={entries} pagination={pagination} base={`/blog/tags/${tag.slug}`} />
    </>
  );
}
