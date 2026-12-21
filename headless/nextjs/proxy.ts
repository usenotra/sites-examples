import { createSiteAgentProxy } from "@usenotra/sdk/sites";
import { NextResponse } from "next/server";

import { NOTRA_SITE } from "@/lib/notra";

// AI agents ask this app for llms.txt and Markdown; the Notra site answers them.
const agents = createSiteAgentProxy({ site: NOTRA_SITE });

export async function proxy(request: Request) {
  return (await agents(request)) ?? NextResponse.next();
}

export const config = { matcher: ["/blog/:path*", "/changelog/:path*"] };
