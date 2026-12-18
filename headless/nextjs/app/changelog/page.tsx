import type { Metadata } from "next";

import { notra } from "@/lib/notra";
import { Releases } from "./releases";

export const metadata: Metadata = {
  title: "Changelog",
  description: "Everything new in Loomwell.",
  alternates: { canonical: "/changelog" },
};

export default async function Changelog() {
  const { entries, pagination } = await notra.entries("changelog", { limit: 10 });
  return (
    <>
      <section className="intro">
        <p className="eyebrow">Changelog</p>
        <h1>What&apos;s new in Loomwell</h1>
        <p className="lead">New features, improvements and fixes, newest first.</p>
      </section>
      <Releases entries={entries} pagination={pagination} />
    </>
  );
}
