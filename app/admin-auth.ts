import { env } from "cloudflare:workers";
import { headers } from "next/headers";
import { getChatGPTUser } from "./chatgpt-auth";

const COOKIE_NAME = "bear_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30;

type SessionPayload = { email: string; expiresAt: number };

function allowedEmails() {
  return (env.ADMIN_ALLOWED_EMAILS || "")
    .split(",")
    .map((email) => email.trim().toLocaleLowerCase("tr-TR"))
    .filter(Boolean);
}

function isAllowed(email: string) {
  return allowedEmails().includes(email.toLocaleLowerCase("tr-TR"));
}

function bytesToBase64Url(bytes: Uint8Array) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function stringToBase64Url(value: string) {
  return bytesToBase64Url(new TextEncoder().encode(value));
}

function base64UrlToString(value: string) {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(value.length / 4) * 4, "=");
  const binary = atob(base64);
  return new TextDecoder().decode(Uint8Array.from(binary, (char) => char.charCodeAt(0)));
}

async function sameSecret(left: string, right: string) {
  const [leftHash, rightHash] = await Promise.all([
    crypto.subtle.digest("SHA-256", new TextEncoder().encode(left)),
    crypto.subtle.digest("SHA-256", new TextEncoder().encode(right)),
  ]);
  const a = new Uint8Array(leftHash), b = new Uint8Array(rightHash);
  let different = a.length ^ b.length;
  for (let index = 0; index < Math.min(a.length, b.length); index += 1) different |= a[index] ^ b[index];
  return different === 0;
}

async function hmac(value: string) {
  if (!env.ADMIN_SESSION_SECRET) return "";
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(env.ADMIN_SESSION_SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return bytesToBase64Url(new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value))));
}

async function standaloneAdmin() {
  const requestHeaders = await headers();
  const cookies = requestHeaders.get("cookie") || "";
  const encoded = cookies.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${COOKIE_NAME}=`))?.slice(COOKIE_NAME.length + 1);
  if (!encoded || !env.ADMIN_SESSION_SECRET) return null;
  const [payloadPart, signature] = encoded.split(".");
  if (!payloadPart || !signature || !await sameSecret(signature, await hmac(payloadPart))) return null;
  try {
    const payload = JSON.parse(base64UrlToString(payloadPart)) as SessionPayload;
    if (!payload.email || payload.expiresAt < Date.now() || !isAllowed(payload.email)) return null;
    return { userId: payload.email, displayName: "Bear Lounge", email: payload.email, fullName: null };
  } catch {
    return null;
  }
}

export async function getAdminUser() {
  const user = await getChatGPTUser();
  if (user && (isAllowed(user.email) || (process.env.NODE_ENV !== "production" && user.email === "seedy@sites.test"))) return user;
  return standaloneAdmin();
}

export async function verifyAdminPassword(password: string) {
  const email = allowedEmails()[0];
  if (!email || !password || !env.ADMIN_PASSWORD) return null;
  return await sameSecret(password, env.ADMIN_PASSWORD) ? email : null;
}

export async function createAdminSession(email: string) {
  const payload = stringToBase64Url(JSON.stringify({ email, expiresAt: Date.now() + SESSION_TTL_SECONDS * 1000 } satisfies SessionPayload));
  return `${payload}.${await hmac(payload)}`;
}

export function adminSessionCookie(value: string, maxAge = SESSION_TTL_SECONDS) {
  return `${COOKIE_NAME}=${value}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;
}

export function adminSignOutPath() {
  return "/api/admin/logout";
}
