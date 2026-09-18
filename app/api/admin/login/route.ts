import { adminSessionCookie, createAdminSession, verifyAdminPassword } from "../../../admin-auth";

export async function POST(request: Request) {
  if (Number(request.headers.get("content-length") || 0) > 4_096) {
    return Response.json({ error: "Geçersiz istek" }, { status: 400 });
  }
  let body: { password?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Geçersiz istek" }, { status: 400 });
  }
  const password = typeof body.password === "string" ? body.password : "";
  const email = await verifyAdminPassword(password);
  if (!email) return Response.json({ error: "Şifre hatalı" }, { status: 401 });
  const session = await createAdminSession(email);
  return Response.json({ ok: true }, { headers: { "set-cookie": adminSessionCookie(session), "cache-control": "no-store" } });
}
