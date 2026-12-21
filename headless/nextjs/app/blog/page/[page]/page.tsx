import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { BlogList } from "@/components/blog-list";
import { TagBar } from "@/components/tag-bar";
import { notra, PAGE_SIZE, pageNumber } from "@/lib/notra";

type Props = { params: Promise<{ page: string }> };

// Nothing is rendered at build time. Each page renders on its first visit,
// then is cached like the fetches inside it until the "notra" tag expires.
export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { page } = await params;
  return { title: `Blog, page ${page}`, alternates: { canonical: `/blog/page/${page}` } };
}

export default async function BlogPage({ params }: Props) {
  const page = pageNumber((await params).page);
  if (!page) {
    notFound();
  }
  const { entries, pagination } = await notra.entries("blog", { page, limit: PAGE_SIZE });
  if (entries.length === 0) {
    notFound();
  }
  return (
    <>
      <section className="intro">
        <p className="eyebrow">The Loomwell blog</p>
        <h1>Older posts</h1>
      </section>
      <TagBar />
      <BlogList entries={entries} pagination={pagination} base="/blog" />
    </>
  );
}
