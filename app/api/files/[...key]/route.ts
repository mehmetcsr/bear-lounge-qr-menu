import { env } from "cloudflare:workers";

export async function GET(_: Request, context: { params: Promise<{ key: string[] }> }) {
  const { key: parts } = await context.params;
  const key = parts.join("/");
  if (!key.startsWith("products/")) return new Response("Not found", { status: 404 });
  if (env.MEDIA) {
    const object = await env.MEDIA.getWithMetadata<{ contentType?: string }>(key, { type: "arrayBuffer" });
    if (!object.value) return new Response("Not found", { status: 404 });
    return new Response(object.value, { headers: {
      "content-type": object.metadata?.contentType || "application/octet-stream",
      "cache-control": "public,max-age=31536000,immutable",
    } });
  }
  if (!env.BUCKET) return new Response("Not found", { status: 404 });
  const object = await env.BUCKET.get(key);
  if (!object) return new Response("Not found", { status: 404 });
  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set("etag", object.httpEtag);
  headers.set("cache-control", "public,max-age=31536000,immutable");
  return new Response(object.body, { headers });
}
