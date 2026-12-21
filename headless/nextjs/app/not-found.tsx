import Link from "next/link";

export default function NotFound() {
  return (
    <section className="state">
      <p className="eyebrow">404</p>
      <h1>This page doesn&apos;t exist.</h1>
      <p className="lead">It may have moved, or it was never published.</p>
      <Link className="button" href="/blog">
        Back to the blog
      </Link>
    </section>
  );
}
