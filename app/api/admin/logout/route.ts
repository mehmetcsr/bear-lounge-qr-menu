import { adminSessionCookie } from "../../../admin-auth";

export async function GET(request: Request) {
  return new Response(null, {
    status: 303,
    headers: { location: new URL("/admin/login", request.url).toString(), "set-cookie": adminSessionCookie("", 0), "cache-control": "no-store" },
  });
}
