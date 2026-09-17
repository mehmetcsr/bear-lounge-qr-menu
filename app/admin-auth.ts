import { env } from "cloudflare:workers";
import { getChatGPTUser } from "./chatgpt-auth";

export async function getAdminUser() {
  const user = await getChatGPTUser();
  if (!user) return null;
  if (process.env.NODE_ENV !== "production" && user.email === "seedy@sites.test") return user;
  const allowed = (env.ADMIN_ALLOWED_EMAILS || "")
    .split(",")
    .map((email) => email.trim().toLocaleLowerCase("tr-TR"))
    .filter(Boolean);
  return allowed.includes(user.email.toLocaleLowerCase("tr-TR")) ? user : null;
}
