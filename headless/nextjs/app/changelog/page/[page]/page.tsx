import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { notra, pageNumber } from "@/lib/notra";
import { Releases } from "../../releases";

type Props = { params: Promise<{ page: string }> };

// Nothing is rendered at build time. Each page renders on its first visit,
// then is cached like the fetches inside it until the "notra" tag expires.
export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { page } = await params;
  return { title: `Changelog, page ${page}`, alternates: { canonical: `/changelog/page/${page}` } };
}

export default async function ChangelogPage({ params }: Props) {
  const page = pageNumber((await params).page);
  if (!page) {
    notFound();
  }
  const { entries, pagination } = await notra.entries("changelog", { page, limit: 10 });
  if (entries.length === 0) {
    notFound();
  }
  return (
    <>
      <section className="intro">
        <p className="eyebrow">Changelog</p>
        <h1>Earlier releases</h1>
      </section>
      <Releases entries={entries} pagination={pagination} />
    </>
  );
}
