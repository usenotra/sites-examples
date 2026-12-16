import { verifyWebhook } from "@usenotra/sdk/sites";
import { revalidateTag } from "next/cache";

// Notra calls this when a publish goes live. Expiring the "notra" tag refreshes
// every page, list and the sitemap, since they all read through lib/notra.ts.
export async function POST(request: Request) {
  const event = await verifyWebhook(request, process.env.NOTRA_WEBHOOK_SECRET);
  if (!event) {
    return new Response(null, { status: 401 });
  }
  if (event.type === "site.content.published") {
    revalidateTag("notra", { expire: 0 });
  }
  return new Response(null, { status: 204 });
}
