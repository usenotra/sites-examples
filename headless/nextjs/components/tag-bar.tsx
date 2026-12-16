import Link from "next/link";

import { notra } from "@/lib/notra";

export async function TagBar({ active }: { active?: string }) {
  const tags = await notra.tags("blog");
  return (
    <nav className="tags" aria-label="Tags">
      <Link href="/blog" aria-current={active ? undefined : "page"}>
        All
      </Link>
      {tags.map((tag) => (
        <Link key={tag.slug} href={`/blog/tags/${tag.slug}`} aria-current={active === tag.slug ? "page" : undefined}>
          {tag.name}
          <span>{tag.count}</span>
        </Link>
      ))}
    </nav>
  );
}
