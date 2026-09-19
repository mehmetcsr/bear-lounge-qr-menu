import { env } from "cloudflare:workers";
import { seedBranches, seedCategories, seedProducts, seedSettings } from "../app/menu-data";

type MenuProductRow = {
  id: number; categoryId: number; name: string; description: string; price: number;
  variants: string; image: string; status: "active" | "sold_out" | "hidden"; sortOrder: number;
};

let seeding: Promise<void> | null = null;

function db() {
  if (!env.DB) throw new Error("DB_UNAVAILABLE");
  return env.DB;
}

async function seedDatabase() {
  const database = db();
  const existing = await database.prepare("SELECT COUNT(*) AS count FROM categories").first<{ count: number }>();
  if ((existing?.count ?? 0) > 0) return;

  await database.batch(seedCategories.map((category) =>
    database.prepare("INSERT INTO categories(id,name,slug,sort_order,active) VALUES(?,?,?,?,?)")
      .bind(category.id, category.name, category.slug, category.order, category.active ? 1 : 0)
  ));
  for (let start = 0; start < seedProducts.length; start += 40) {
    await database.batch(seedProducts.slice(start, start + 40).map((product) =>
      database.prepare("INSERT INTO products(id,category_id,name,description,price,variants,image,status,sort_order) VALUES(?,?,?,?,?,?,?,?,?)")
        .bind(product.id, product.categoryId, product.name, product.description, product.price, JSON.stringify(product.variants), "", "active", product.order)
    ));
  }
  await database.batch(seedBranches.map((branch) =>
    database.prepare("INSERT INTO branches(id,name,address,map_url,phone,opening_hours,sort_order,active) VALUES(?,?,?,?,?,?,?,?)")
      .bind(branch.id, branch.name, branch.address, branch.mapUrl, branch.phone, branch.openingHours, branch.order, branch.active ? 1 : 0)
  ));
  await database.batch(Object.entries(seedSettings).map(([key, value]) =>
    database.prepare("INSERT INTO site_settings(key,value) VALUES(?,?)").bind(key, value)
  ));
  await database.batch(seedBranches.map((branch) =>
    database.prepare("INSERT INTO site_settings(key,value) VALUES(?,?)").bind(`branchReviewUrl:${branch.id}`, branch.reviewUrl)
  ));
}

export async function ensureSeeded() {
  if (!seeding) seeding = seedDatabase().catch((error) => { seeding = null; throw error; });
  await seeding;
  return db();
}

export async function getMenuData(admin = false) {
  const database = await ensureSeeded();
  const categorySql = admin
    ? "SELECT id,name,slug,sort_order AS sortOrder,active FROM categories ORDER BY sort_order,id"
    : "SELECT id,name,slug,sort_order AS sortOrder,active FROM categories WHERE active=1 ORDER BY sort_order,id";
  const productSql = admin
    ? "SELECT id,category_id AS categoryId,name,description,price,variants,image,status,sort_order AS sortOrder FROM products ORDER BY category_id,sort_order,id"
    : "SELECT p.id,p.category_id AS categoryId,p.name,p.description,p.price,p.variants,p.image,p.status,p.sort_order AS sortOrder FROM products p JOIN categories c ON c.id=p.category_id WHERE p.status!='hidden' AND c.active=1 ORDER BY c.sort_order,p.sort_order,p.id";
  const branchSql = admin
    ? "SELECT id,name,address,map_url AS mapUrl,phone,opening_hours AS openingHours,sort_order AS sortOrder,active FROM branches ORDER BY sort_order,id"
    : "SELECT id,name,address,map_url AS mapUrl,phone,opening_hours AS openingHours,sort_order AS sortOrder,active FROM branches WHERE active=1 ORDER BY sort_order,id";
  const [categoryResult, productResult, branchResult, settingsResult] = await Promise.all([
    database.prepare(categorySql).all(),
    database.prepare(productSql).all<MenuProductRow>(),
    database.prepare(branchSql).all(),
    database.prepare("SELECT key,value FROM site_settings").all<{ key: string; value: string }>(),
  ]);
  const settings = Object.fromEntries(settingsResult.results.map((row) => [row.key, row.value]));
  return {
    categories: categoryResult.results.map((row) => ({ ...row, active: Boolean(row.active) })),
    products: productResult.results.map((row) => ({
      ...row,
      variants: (() => { try { return JSON.parse(row.variants || "[]"); } catch { return []; } })(),
    })),
    branches: branchResult.results.map((row) => ({ ...row, reviewUrl: settings[`branchReviewUrl:${row.id}`] || "", active: Boolean(row.active) })),
    settings,
  };
}

export function getDatabase() { return db(); }
