import { createSiteAgentProxy } from "@usenotra/sdk/sites";
import { NextResponse } from "next/server";

// AI agents ask this app for llms.txt and Markdown; the Notra site answers them.
const agents = createSiteAgentProxy({ site: process.env.NOTRA_SITE_ORIGIN ?? "" });

export async function proxy(request: Request) {
  return (await agents(request)) ?? NextResponse.next();
}

export const config = { matcher: ["/blog/:path*", "/changelog/:path*"] };
