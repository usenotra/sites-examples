import type { NextConfig } from "next";

// Leave cacheComponents off: with it on, fetch's `next: { revalidate, tags }`
// no longer caches, so every page would call the content API on each request.
const nextConfig: NextConfig = {};

export default nextConfig;
