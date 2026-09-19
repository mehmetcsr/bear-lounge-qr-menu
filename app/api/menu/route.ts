import { getAdminUser } from "../../admin-auth";
import { getDatabase, getMenuData } from "../../../db/store";

type Json = Record<string, unknown>;
const isObject = (value: unknown): value is Json => !!value && typeof value === "object" && !Array.isArray(value);
const clean = (value: unknown, max = 500) => typeof value === "string" ? value.trim().slice(0, max) : "";
const idOf = (value: unknown) => Number.isInteger(Number(value)) && Number(value) > 0 ? Number(value) : null;
const slugify = (value: string) => value.toLocaleLowerCase("tr-TR").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const fail = (message: string, status = 400) => Response.json({ error: message }, { status });

async function bodyOf(request: Request) {
  const size = Number(request.headers.get("content-length") || 0);
  if (size > 150_000) throw new Error("İstek çok büyük");
  const body: unknown = await request.json();
  if (!isObject(body)) throw new Error("Geçersiz istek");
  return body;
}

async function admin() {
  const user = await getAdminUser();
  return user || null;
}

async function audit(userId: string, action: string, entity: string, entityId: string, payload: unknown) {
  const database = getDatabase();
  await database.prepare("INSERT INTO audit_logs(user_id,action,entity,entity_id,payload) VALUES(?,?,?,?,?)")
    .bind(userId, action, entity, entityId, JSON.stringify(payload)).run();
}

export async function GET(request: Request) {
  const wantsAdmin = new URL(request.url).searchParams.get("admin") === "1";
  if (wantsAdmin && !await admin()) return fail("Yetkisiz erişim", 401);
  try {
    const data = await getMenuData(wantsAdmin);
    return Response.json(data, { headers: { "cache-control": wantsAdmin ? "private,no-store" : "public,max-age=30,s-maxage=60,stale-while-revalidate=300" } });
  } catch {
    return fail("Menü şu anda yüklenemiyor", 503);
  }
}

export async function POST(request: Request) {
  const user = await admin();
  if (!user) return fail("Yetkisiz erişim", 401);
  let body: Json;
  try { body = await bodyOf(request); } catch (error) { return fail(error instanceof Error ? error.message : "Geçersiz istek"); }
  const entity = body.entity;
  const data = isObject(body.data) ? body.data : {};
  const database = getDatabase();

  if (entity === "category") {
    const name = clean(data.name, 80);
    if (name.length < 2) return fail("Kategori adı gerekli");
    const order = await database.prepare("SELECT COALESCE(MAX(sort_order),-1)+1 AS value FROM categories").first<{ value: number }>();
    const result = await database.prepare("INSERT INTO categories(name,slug,sort_order,active) VALUES(?,?,?,1)")
      .bind(name, `${slugify(name)}-${crypto.randomUUID().slice(0, 6)}`, order?.value ?? 0).run();
    await audit(user.userId, "create", "category", String(result.meta.last_row_id), { name });
    return Response.json({ ok: true, id: result.meta.last_row_id }, { status: 201 });
  }
  if (entity === "product") {
    const name = clean(data.name, 120), price = Number(data.price), categoryId = idOf(data.categoryId);
    if (name.length < 2 || !Number.isFinite(price) || price < 0 || !categoryId) return fail("Ürün bilgileri eksik");
    const category = await database.prepare("SELECT id FROM categories WHERE id=?").bind(categoryId).first();
    if (!category) return fail("Kategori bulunamadı", 404);
    const order = await database.prepare("SELECT COALESCE(MAX(sort_order),-1)+1 AS value FROM products WHERE category_id=?").bind(categoryId).first<{ value: number }>();
    const result = await database.prepare("INSERT INTO products(category_id,name,description,price,variants,image,status,sort_order) VALUES(?,?,?,?,?,?,?,?)")
      .bind(categoryId, name, clean(data.description), Math.round(price), "[]", clean(data.image, 700), ["active", "sold_out", "hidden"].includes(String(data.status)) ? String(data.status) : "active", order?.value ?? 0).run();
    await audit(user.userId, "create", "product", String(result.meta.last_row_id), { name, price, categoryId });
    return Response.json({ ok: true, id: result.meta.last_row_id }, { status: 201 });
  }
  if (entity === "branch") {
    const name = clean(data.name, 100), address = clean(data.address, 300);
    if (name.length < 2 || address.length < 5) return fail("Şube bilgileri eksik");
    const order = await database.prepare("SELECT COALESCE(MAX(sort_order),-1)+1 AS value FROM branches").first<{ value: number }>();
    const result = await database.prepare("INSERT INTO branches(name,address,map_url,phone,opening_hours,sort_order,active) VALUES(?,?,?,?,?,?,1)")
      .bind(name, address, clean(data.mapUrl, 600), clean(data.phone, 40), clean(data.openingHours, 80) || "09:00 - 02:00", order?.value ?? 0).run();
    const branchId = Number(result.meta.last_row_id);
    if ("reviewUrl" in data) await database.prepare("INSERT INTO site_settings(key,value,updated_at) VALUES(?,?,CURRENT_TIMESTAMP) ON CONFLICT(key) DO UPDATE SET value=excluded.value,updated_at=CURRENT_TIMESTAMP").bind(`branchReviewUrl:${branchId}`, clean(data.reviewUrl, 600)).run();
    await audit(user.userId, "create", "branch", String(result.meta.last_row_id), { name });
    return Response.json({ ok: true, id: branchId }, { status: 201 });
  }
  return fail("Geçersiz işlem");
}

export async function PATCH(request: Request) {
  const user = await admin();
  if (!user) return fail("Yetkisiz erişim", 401);
  let body: Json;
  try { body = await bodyOf(request); } catch (error) { return fail(error instanceof Error ? error.message : "Geçersiz istek"); }
  const entity = clean(body.entity, 30), database = getDatabase();

  if (Array.isArray(body.order) && ["product", "category"].includes(entity)) {
    const ids = body.order.map(idOf);
    if (!ids.length || ids.some((id) => !id)) return fail("Geçersiz sıralama");
    const table = entity === "product" ? "products" : "categories";
    await database.batch(ids.map((id, index) => database.prepare(`UPDATE ${table} SET sort_order=?,updated_at=CURRENT_TIMESTAMP WHERE id=?`).bind(index, id)));
    await audit(user.userId, "reorder", entity, "", ids);
    return Response.json({ ok: true });
  }

  if (entity === "settings") {
    const data = isObject(body.data) ? body.data : {};
    const allowed = new Set(["businessName", "phone", "openingTime", "closingTime", "qrImage", "instagramUrl", "googleUrl", "locationUrl", "primaryColor", "accentColor"]);
    const entries = Object.entries(data).filter(([key]) => allowed.has(key)).map(([key, value]) => [key, clean(value, 700)] as const);
    if (!entries.length) return fail("Kaydedilecek ayar bulunamadı");
    await database.batch(entries.map(([key, value]) => database.prepare("INSERT INTO site_settings(key,value,updated_at) VALUES(?,?,CURRENT_TIMESTAMP) ON CONFLICT(key) DO UPDATE SET value=excluded.value,updated_at=CURRENT_TIMESTAMP").bind(key, value)));
    await audit(user.userId, "update", "settings", "", Object.fromEntries(entries));
    return Response.json({ ok: true });
  }

  const id = idOf(body.id), data = isObject(body.data) ? body.data : null;
  if (!id || !data) return fail("Geçersiz işlem");
  const definitions = {
    product: { table: "products", fields: new Map([["name","name"],["description","description"],["price","price"],["image","image"],["status","status"],["categoryId","category_id"]]) },
    category: { table: "categories", fields: new Map([["name","name"],["active","active"]]) },
    branch: { table: "branches", fields: new Map([["name","name"],["address","address"],["mapUrl","map_url"],["phone","phone"],["openingHours","opening_hours"],["active","active"]]) },
  } as const;
  const definition = definitions[entity as keyof typeof definitions];
  if (!definition) return fail("Geçersiz işlem");
  const entries = Object.entries(data).filter(([key]) => definition.fields.has(key));
  const branchReviewUrl = entity === "branch" && "reviewUrl" in data ? clean(data.reviewUrl, 600) : null;
  if (!entries.length && branchReviewUrl === null) return fail("Değişiklik bulunamadı");
  if (entity === "product") {
    if ("price" in data && (!Number.isFinite(Number(data.price)) || Number(data.price) < 0)) return fail("Geçerli bir fiyat girin");
    if ("name" in data && clean(data.name, 120).length < 2) return fail("Ürün adı gerekli");
    if ("categoryId" in data && (!idOf(data.categoryId) || !await database.prepare("SELECT id FROM categories WHERE id=?").bind(Number(data.categoryId)).first())) return fail("Kategori bulunamadı", 404);
  }
  const values = entries.map(([key, value]) => {
    if (key === "price" || key === "categoryId") return Number(value);
    if (key === "active") return value ? 1 : 0;
    if (key === "status") return ["active", "sold_out", "hidden"].includes(String(value)) ? String(value) : "active";
    return clean(value, key === "address" ? 300 : 700);
  });
  if (entries.length) {
    const sets = entries.map(([key]) => `${definition.fields.get(key)}=?`).join(",");
    await database.prepare(`UPDATE ${definition.table} SET ${sets},updated_at=CURRENT_TIMESTAMP WHERE id=?`).bind(...values, id).run();
  }
  if (branchReviewUrl !== null) await database.prepare("INSERT INTO site_settings(key,value,updated_at) VALUES(?,?,CURRENT_TIMESTAMP) ON CONFLICT(key) DO UPDATE SET value=excluded.value,updated_at=CURRENT_TIMESTAMP").bind(`branchReviewUrl:${id}`, branchReviewUrl).run();
  await audit(user.userId, "update", entity, String(id), data);
  return Response.json({ ok: true });
}

export async function DELETE(request: Request) {
  const user = await admin();
  if (!user) return fail("Yetkisiz erişim", 401);
  const url = new URL(request.url), entity = url.searchParams.get("entity"), id = idOf(url.searchParams.get("id"));
  if (!id || !["product", "category", "branch"].includes(entity || "")) return fail("Geçersiz işlem");
  const database = getDatabase();
  if (entity === "category") {
    await database.batch([
      database.prepare("DELETE FROM products WHERE category_id=?").bind(id),
      database.prepare("DELETE FROM categories WHERE id=?").bind(id),
    ]);
  } else {
    await database.prepare(`DELETE FROM ${entity === "product" ? "products" : "branches"} WHERE id=?`).bind(id).run();
  }
  await audit(user.userId, "delete", entity || "", String(id), {});
  return Response.json({ ok: true });
}
