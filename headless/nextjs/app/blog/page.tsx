import type { Metadata } from "next";

import { BlogList } from "@/components/blog-list";
import { TagBar } from "@/components/tag-bar";
import { notra, PAGE_SIZE } from "@/lib/notra";

export const metadata: Metadata = {
  title: "Blog",
  description: "Notes on remote work, async rituals and building Loomwell.",
  alternates: { canonical: "/blog" },
};

export default async function Blog() {
  const { entries, pagination } = await notra.entries("blog", { limit: PAGE_SIZE });
  return (
    <>
      <section className="intro">
        <p className="eyebrow">The Loomwell blog</p>
        <h1>Notes on working well, apart.</h1>
        <p className="lead">Product news, async rituals and how we build Loomwell.</p>
      </section>
      <TagBar />
      <BlogList entries={entries} pagination={pagination} base="/blog" />
    </>
  );
}
