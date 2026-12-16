import { createHmac, timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";

function verified(request: Request, body: string): boolean {
  const header = (name: string) => request.headers.get(`x-notra-${name}`) ?? "";
  const timestamp = Number(header("timestamp"));
  if (!timestamp || Math.abs(Date.now() / 1000 - timestamp) > 300) {
    return false;
  }
  const secret = Buffer.from((process.env.NOTRA_WEBHOOK_SECRET ?? "").replace(/^whsec_/, ""), "base64");
  // Without the real secret, anyone could sign with an empty key.
  if (secret.length !== 32) {
    return false;
  }
  const message = `${header("event-id")}.${header("delivery-id")}.${timestamp}.${body}`;
  const expected = Buffer.from(`v1,${createHmac("sha256", secret).update(message).digest("base64")}`);
  const received = Buffer.from(header("signature"));
  return received.length === expected.length && timingSafeEqual(received, expected);
}

export async function POST(request: Request) {
  const body = await request.text();
  if (!verified(request, body)) {
    return new Response(null, { status: 401 });
  }
  const event = JSON.parse(body);
  if (event.type === "site.content.published") {
    revalidateTag("notra", { expire: 0 });
  }
  return new Response(null, { status: 204 });
}
