"use client";

// retry() fetches the page again from the server (Next.js 16.3+).
// reset() would only re-render what the browser already has.
export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <section className="state">
      <p className="eyebrow">Something went wrong</p>
      <h1>We couldn&apos;t load this page.</h1>
      <p className="lead">The content service didn&apos;t answer. It&apos;s usually back within a few seconds.</p>
      <button type="button" className="button" onClick={() => retry()}>
        Try again
      </button>
    </section>
  );
}
