import { env } from "cloudflare:workers";
import { getAdminUser } from "../../admin-auth";

const allowed = new Set(["image/jpeg", "image/png", "image/webp"]);

export async function POST(request: Request) {
  if (!await getAdminUser()) return Response.json({ error: "Yetkisiz erişim" }, { status: 401 });
  const file = (await request.formData()).get("file");
  if (!(file instanceof File) || !allowed.has(file.type)) return Response.json({ error: "JPG, PNG veya WEBP görsel seçin" }, { status: 400 });
  if (file.size > 6_000_000) return Response.json({ error: "Görsel en fazla 6 MB olabilir" }, { status: 413 });
  const extension = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  const key = `products/${crypto.randomUUID()}.${extension}`;
  await env.BUCKET.put(key, await file.arrayBuffer(), { httpMetadata: { contentType: file.type, cacheControl: "public,max-age=31536000,immutable" } });
  return Response.json({ key, url: `/api/files/${key}` });
}
