"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Building2, CheckCircle2, Eye, Image as ImageIcon, LayoutDashboard, Link2, Loader2, LogOut, Pencil, Plus, QrCode, Search, Settings2, Tags, Trash2, Upload, UtensilsCrossed } from "lucide-react";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Branch, Category, MenuData, Product } from "../menu-app";

type Section = "dashboard" | "products" | "categories" | "media" | "business" | "branches" | "social" | "settings" | "qr";
type EditableProduct = Partial<Product> & { isNew?: boolean };
type DeleteTarget = { entity: "product" | "category" | "branch"; id: number; name: string } | null;

const nav = [
  ["products", "Ürünler", UtensilsCrossed], ["categories", "Kategoriler", Tags], ["settings", "Site Ayarları", Settings2], ["qr", "QR Kod", QrCode],
] as const;

async function api(path: string, init?: RequestInit) {
  const response = await fetch(path, { ...init, headers: init?.body instanceof FormData ? init.headers : { "content-type": "application/json", ...init?.headers } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "İşlem tamamlanamadı");
  return data;
}

export default function AdminApp({ user, signOutPath }: { user: { name: string; email: string }; signOutPath: string }) {
  const [section, setSection] = useState<Section>("products");
  const [data, setData] = useState<MenuData | null>(null);
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [editing, setEditing] = useState<EditableProduct | null>(null);
  const [deleting, setDeleting] = useState<DeleteTarget>(null);
  const [dragging, setDragging] = useState<{ entity: "product" | "category"; id: number } | null>(null);

  async function load() {
    try { setData(await api("/api/menu?admin=1")); }
    catch (error) { toast.error(error instanceof Error ? error.message : "Veriler yüklenemedi"); }
  }
  useEffect(() => { void load(); }, []);

  async function run(action: () => Promise<unknown>, message = "Kaydedildi") {
    setBusy(true);
    try { await action(); await load(); toast.success(message); }
    catch (error) { toast.error(error instanceof Error ? error.message : "İşlem tamamlanamadı"); }
    finally { setBusy(false); }
  }

  const filteredProducts = useMemo(() => {
    if (!data) return [];
    const term = query.toLocaleLowerCase("tr-TR");
    return data.products.filter((product) => (categoryFilter === "all" || product.categoryId === Number(categoryFilter)) && `${product.name} ${product.description}`.toLocaleLowerCase("tr-TR").includes(term));
  }, [data, query, categoryFilter]);

  async function saveProduct() {
    if (!editing || !editing.name || !editing.categoryId || editing.price === undefined) return toast.error("Ürün adı, kategori ve fiyat gerekli");
    const payload = { name: editing.name, description: editing.description || "", price: Number(editing.price), categoryId: Number(editing.categoryId), status: editing.status || "active", image: editing.image || "" };
    await run(async () => {
      if (editing.isNew) await api("/api/menu", { method: "POST", body: JSON.stringify({ entity: "product", data: payload }) });
      else await api("/api/menu", { method: "PATCH", body: JSON.stringify({ entity: "product", id: editing.id, data: payload }) });
      setEditing(null);
    }, editing.isNew ? "Ürün eklendi" : "Ürün güncellendi");
  }

  async function uploadImage(file: File) {
    if (!editing) return;
    const form = new FormData(); form.set("file", file);
    await run(async () => {
      const uploaded = await api("/api/upload", { method: "POST", body: form });
      if (editing.id) await api("/api/menu", { method: "PATCH", body: JSON.stringify({ entity: "product", id: editing.id, data: { image: uploaded.url } }) });
      setEditing((current) => current ? { ...current, image: uploaded.url } : current);
    }, "Görsel yüklendi");
  }

  async function patch(entity: string, id: number, values: Record<string, unknown>, message = "Kaydedildi") {
    await run(() => api("/api/menu", { method: "PATCH", body: JSON.stringify({ entity, id, data: values }) }), message);
  }

  async function reorder(entity: "product" | "category", ids: number[]) {
    await run(() => api("/api/menu", { method: "PATCH", body: JSON.stringify({ entity, order: ids }) }), "Sıralama güncellendi");
  }

  function moveProduct(product: Product, direction: -1 | 1) {
    if (!data) return;
    const siblings = data.products.filter((item) => item.categoryId === product.categoryId).sort((a, b) => a.sortOrder - b.sortOrder);
    const index = siblings.findIndex((item) => item.id === product.id), target = index + direction;
    if (target < 0 || target >= siblings.length) return;
    [siblings[index], siblings[target]] = [siblings[target], siblings[index]];
    void reorder("product", siblings.map((item) => item.id));
  }

  function moveCategory(category: Category, direction: -1 | 1) {
    if (!data) return;
    const ordered = [...data.categories].sort((a, b) => a.sortOrder - b.sortOrder), index = ordered.findIndex((item) => item.id === category.id), target = index + direction;
    if (target < 0 || target >= ordered.length) return;
    [ordered[index], ordered[target]] = [ordered[target], ordered[index]];
    void reorder("category", ordered.map((item) => item.id));
  }

  function dropOn(entity: "product" | "category", targetId: number) {
    if (!data || !dragging || dragging.entity !== entity || dragging.id === targetId) return;
    const source = dragging.id;
    const collection = entity === "category" ? [...data.categories] : [...data.products];
    const target = collection.find((item) => item.id === targetId);
    const sourceItem = collection.find((item) => item.id === source);
    if (!target || !sourceItem || (entity === "product" && (target as Product).categoryId !== (sourceItem as Product).categoryId)) return;
    const scoped = entity === "category" ? collection : (collection as Product[]).filter((item) => item.categoryId === (target as Product).categoryId);
    scoped.sort((a, b) => a.sortOrder - b.sortOrder);
    const from = scoped.findIndex((item) => item.id === source), to = scoped.findIndex((item) => item.id === targetId);
    const [moved] = scoped.splice(from, 1); scoped.splice(to, 0, moved);
    setDragging(null); void reorder(entity, scoped.map((item) => item.id));
  }

  async function confirmDelete() {
    if (!deleting) return;
    await run(() => api(`/api/menu?entity=${deleting.entity}&id=${deleting.id}`, { method: "DELETE" }), "Silindi");
    setDeleting(null);
  }

  if (!data) return <main className="admin-loading"><div><Skeleton className="h-10 w-52" /><Skeleton className="h-28 w-full" /><Skeleton className="h-28 w-full" /></div></main>;

  const stats = {
    active: data.products.filter((product) => product.status === "active").length,
    sold: data.products.filter((product) => product.status === "sold_out").length,
    hidden: data.products.filter((product) => product.status === "hidden").length,
    images: data.products.filter((product) => product.image).length,
  };

  return <main className="admin-shell">
    <aside className="admin-sidebar"><a className="admin-brand" href="/"><b>BEAR</b><em>lounge</em><small>YÖNETİM</small></a><nav>{nav.map(([id, label, Icon]) => <button key={id} className={section === id ? "active" : ""} onClick={() => setSection(id)}><Icon size={18} />{label}</button>)}</nav></aside>
    <section className="admin-main">
      <header className="admin-topbar"><div><span>BEAR LOUNGE</span><b>{nav.find(([id]) => id === section)?.[1]}</b></div><div className="admin-topbar-actions"><a href="/" target="_blank" rel="noopener noreferrer"><Eye size={17} /> Menüyü gör</a><a href={signOutPath} className="admin-signout"><LogOut size={17} /> Çıkış yap</a></div></header>
      <nav className="admin-mobile-nav" aria-label="Yönetim bölümleri">{nav.map(([id, label, Icon]) => <button key={id} type="button" aria-current={section === id ? "page" : undefined} className={section === id ? "active" : ""} onClick={() => setSection(id)}><Icon size={17} />{label}</button>)}</nav>
      <div className="admin-content">
        {section === "dashboard" && <><PageTitle title="Genel görünüm" note="Menünüzün güncel durumunu tek bakışta görün." /><div className="stat-grid"><Stat label="Aktif ürün" value={stats.active} tone="orange" /><Stat label="Tükendi" value={stats.sold} /><Stat label="Gizli" value={stats.hidden} /><Stat label="Görselli ürün" value={stats.images} /></div><section className="admin-panel welcome-panel"><div><CheckCircle2 size={28} /><h2>Menü yayına hazır</h2><p>{data.categories.length} kategori ve {data.products.length} ürün yönetiliyor. Değişiklikler müşteri menüsüne otomatik yansır.</p></div><button onClick={() => setSection("products")}>Ürünleri yönet</button></section></>}

        {section === "products" && <><PageTitle title="Ürünler" note={`${data.products.length} ürün`} action={<button className="primary-btn" onClick={() => setEditing({ isNew: true, name: "", description: "", price: 0, categoryId: data.categories[0]?.id, status: "active" })}><Plus size={17} /> Yeni ürün</button>} /><div className="admin-toolbar"><label><Search size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Ürün ara..." /></label><Select value={categoryFilter} onValueChange={setCategoryFilter}><SelectTrigger><SelectValue placeholder="Kategori" /></SelectTrigger><SelectContent><SelectItem value="all">Tüm kategoriler</SelectItem>{data.categories.map((category) => <SelectItem key={category.id} value={String(category.id)}>{category.name}</SelectItem>)}</SelectContent></Select></div><div className="product-table"><div className="table-head"><span>Ürün</span><span>Kategori</span><span>Fiyat</span><span>Durum</span><span>İşlem</span></div>{filteredProducts.map((product) => <div key={product.id} className="product-row" draggable onDragStart={() => setDragging({ entity: "product", id: product.id })} onDragOver={(event) => event.preventDefault()} onDrop={() => dropOn("product", product.id)}><div className="admin-product"><div>{product.image ? <img src={product.image} alt="" /> : <ImageIcon size={18} />}</div><span><b>{product.name}</b><small>{product.description || "Açıklama yok"}</small></span></div><span>{data.categories.find((category) => category.id === product.categoryId)?.name}</span><strong>{product.price} ₺</strong><Status value={product.status} /><div className="row-actions"><button onClick={() => moveProduct(product, -1)} aria-label="Yukarı taşı"><ArrowUp size={16} /></button><button onClick={() => moveProduct(product, 1)} aria-label="Aşağı taşı"><ArrowDown size={16} /></button><button onClick={() => setEditing(product)} aria-label="Düzenle"><Pencil size={16} /></button><button className="danger" onClick={() => setDeleting({ entity: "product", id: product.id, name: product.name })} aria-label="Sil"><Trash2 size={16} /></button></div></div>)}</div></>}

        {section === "categories" && <Categories data={data} busy={busy} patch={patch} move={moveCategory} create={(name) => run(() => api("/api/menu", { method: "POST", body: JSON.stringify({ entity: "category", data: { name } }) }), "Kategori eklendi")} remove={setDeleting} drag={setDragging} drop={dropOn} />}
        {section === "media" && <><PageTitle title="Medya / Görseller" note="Ürünlere bağlı görseller" /><div className="media-grid">{data.products.filter((product) => product.image).map((product) => <article key={product.id}><img src={product.image} alt={product.name} /><div><b>{product.name}</b><button onClick={() => patch("product", product.id, { image: "" }, "Görsel kaldırıldı")}><Trash2 size={15} /> Kaldır</button></div></article>)}{!stats.images && <div className="admin-empty"><ImageIcon size={28} /><h3>Henüz ürün görseli yok</h3><p>Ürünler bölümünden bir ürünü düzenleyerek görsel ekleyebilirsiniz.</p></div>}</div></>}
        {section === "business" && <SettingsForm title="İşletme Bilgileri" note="Müşteri tarafında görünen temel bilgiler" fields={["businessName","phone"]} data={data} run={run} />}
        {section === "social" && <SettingsForm title="Sosyal Medya / Linkler" note="Gerçek bağlantıları eklediğinizde hızlı erişim alanı aktif olur." fields={["instagramUrl","googleUrl","locationUrl"]} data={data} run={run} />}
        {section === "settings" && <SiteSettings data={data} run={run} />}
        {section === "qr" && <><PageTitle title="QR Kod" note="Menü QR görseliniz" /><section className="admin-panel qr-panel"><img src={data.settings.qrImage || "/bear-menu-qr.jpg"} alt="Bear Lounge menü QR kodu" /><a className="secondary-btn" href={data.settings.qrImage || "/bear-menu-qr.jpg"} download="bear-menu-qr.jpg">QR görselini indir</a></section></>}
        {section === "branches" && <Branches data={data} patch={patch} create={(values) => run(() => api("/api/menu", { method: "POST", body: JSON.stringify({ entity: "branch", data: values }) }), "Şube eklendi")} remove={setDeleting} />}
      </div>
    </section>

    <Dialog open={!!editing} onOpenChange={(open) => !open && setEditing(null)}><DialogContent className="admin-dialog"><DialogHeader><DialogTitle>{editing?.isNew ? "Yeni ürün" : "Ürünü düzenle"}</DialogTitle><DialogDescription>Ürün bilgileri menüye kaydedilir.</DialogDescription></DialogHeader>{editing && <div className="form-grid"><label className="wide">Ürün adı<input value={editing.name || ""} onChange={(event) => setEditing({ ...editing, name: event.target.value })} /></label><label>Fiyat<input type="number" min="0" value={editing.price ?? 0} onChange={(event) => setEditing({ ...editing, price: Number(event.target.value) })} /></label><label>Kategori<Select value={String(editing.categoryId || "")} onValueChange={(value) => setEditing({ ...editing, categoryId: Number(value) })}><SelectTrigger className="w-full"><SelectValue /></SelectTrigger><SelectContent>{data.categories.map((category) => <SelectItem key={category.id} value={String(category.id)}>{category.name}</SelectItem>)}</SelectContent></Select></label><label className="wide">Açıklama<textarea value={editing.description || ""} onChange={(event) => setEditing({ ...editing, description: event.target.value })} /></label><label>Durum<Select value={editing.status || "active"} onValueChange={(value) => setEditing({ ...editing, status: value as Product["status"] })}><SelectTrigger className="w-full"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="active">Aktif</SelectItem><SelectItem value="sold_out">Tükendi</SelectItem><SelectItem value="hidden">Gizli</SelectItem></SelectContent></Select></label>{!editing.isNew && <label className="upload-field">Ürün görseli<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => event.target.files?.[0] && void uploadImage(event.target.files[0])} /><span><Upload size={17} /> JPG, PNG veya WEBP</span></label>}{editing.image && <div className="image-preview"><img src={editing.image} alt="Ürün önizleme" /><button onClick={() => patch("product", editing.id!, { image: "" }, "Görsel kaldırıldı")}><Trash2 size={15} /></button></div>}</div>}<DialogFooter><button className="secondary-btn" onClick={() => setEditing(null)}>Vazgeç</button><button className="primary-btn" disabled={busy} onClick={() => void saveProduct()}>{busy && <Loader2 className="spin" size={16} />} Kaydet</button></DialogFooter></DialogContent></Dialog>

    <AlertDialog open={!!deleting} onOpenChange={(open) => !open && setDeleting(null)}><AlertDialogContent className="delete-dialog"><AlertDialogHeader><AlertDialogTitle>{deleting?.name} silinsin mi?</AlertDialogTitle><AlertDialogDescription>Bu işlem geri alınamaz. Kategori silinirse içindeki ürünler de silinir.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel disabled={busy}>Vazgeç</AlertDialogCancel><AlertDialogAction className="delete-confirm-btn" variant="destructive" disabled={busy} onClick={() => void confirmDelete()}>{busy ? "Siliniyor..." : "Sil ve kaydet"}</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
    <Toaster richColors position="top-right" />
  </main>;
}

function PageTitle({ title, note, action }: { title: string; note: string; action?: React.ReactNode }) { return <div className="page-title"><div><h1>{title}</h1><p>{note}</p></div>{action}</div>; }
function Stat({ label, value, tone }: { label: string; value: number; tone?: string }) { return <article className={`stat-card ${tone || ""}`}><span>{label}</span><b>{value}</b><small>güncel</small></article>; }
function Status({ value }: { value: Product["status"] }) { return <span className={`status ${value}`}>{value === "active" ? "Aktif" : value === "sold_out" ? "Tükendi" : "Gizli"}</span>; }

function Categories({ data, busy, patch, move, create, remove, drag, drop }: { data: MenuData; busy: boolean; patch: (entity:string,id:number,values:Record<string,unknown>,message?:string)=>Promise<void>; move:(category:Category,direction:-1|1)=>void; create:(name:string)=>Promise<void>; remove:(target:DeleteTarget)=>void; drag:(value:{entity:"category";id:number})=>void; drop:(entity:"category",id:number)=>void }) {
  const [name, setName] = useState("");
  const [categoryError, setCategoryError] = useState("");
  async function submitCategory(event: React.FormEvent) {
    event.preventDefault();
    const value = name.trim();
    if (value.length < 2) { setCategoryError("En az 2 karakterli kategori adı girin."); return; }
    setCategoryError("");
    await create(value);
    // Keep the entered name on failure; clear only when the new category appears.
  }
  useEffect(() => {
    if (name.trim() && data.categories.some((category) => category.name === name.trim())) setName("");
  }, [data.categories]);
return <><PageTitle title="Kategoriler" note="Sürükleyip bırakarak veya oklarla sıralayın." /><form className="inline-create" onSubmit={(event) => void submitCategory(event)}><input value={name} onChange={(event) => setName(event.target.value)} aria-label="Yeni kategori adı" required minLength={2} placeholder="Yeni kategori adı" /><button type="submit" className="primary-btn" disabled={busy}><Plus size={17} /> Ekle</button></form>{categoryError && <p role="alert" className="category-error">{categoryError}</p>}<div className="category-admin-list">{data.categories.map((category) => <div key={category.id} draggable onDragStart={() => drag({ entity: "category", id: category.id })} onDragOver={(event) => event.preventDefault()} onDrop={() => drop("category", category.id)}><span className="drag-handle">⋮⋮</span><input defaultValue={category.name} onBlur={(event) => event.target.value.trim() !== category.name && void patch("category", category.id, { name: event.target.value.trim() })} /><Switch checked={category.active} onCheckedChange={(checked) => void patch("category", category.id, { active: checked }, checked ? "Kategori açıldı" : "Kategori kapatıldı")} /><div className="row-actions"><button onClick={() => move(category, -1)}><ArrowUp size={16} /></button><button onClick={() => move(category, 1)}><ArrowDown size={16} /></button><button className="danger" onClick={() => remove({ entity: "category", id: category.id, name: category.name })}><Trash2 size={16} /></button></div></div>)}</div></>;
}

const labels: Record<string,string> = { businessName:"İşletme adı", phone:"Telefon", openingTime:"Açılış saati", closingTime:"Kapanış saati", instagramUrl:"Instagram bağlantısı", googleUrl:"Google yorum bağlantısı", locationUrl:"Konum bağlantısı", primaryColor:"Ana renk", accentColor:"Vurgu rengi" };
function SettingsForm({ title, note, fields, data, run }: { title:string; note:string; fields:string[]; data:MenuData; run:(action:()=>Promise<unknown>,message?:string)=>Promise<void> }) {
  const [values, setValues] = useState(() => Object.fromEntries(fields.map((field) => [field, data.settings[field] || (field === "openingTime" ? "09:00" : field === "closingTime" ? "02:00" : "")])));
  return <><PageTitle title={title} note={note} /><form className="admin-panel settings-form" onSubmit={(event) => { event.preventDefault(); void run(() => api("/api/menu", { method:"PATCH", body:JSON.stringify({ entity:"settings", data:values }) }), "Ayarlar kaydedildi"); }}>{fields.map((field) => <label key={field}>{labels[field]}<input type={field.endsWith("Time") ? "time" : field.toLowerCase().includes("color") ? "color" : field === "phone" ? "tel" : field.toLowerCase().includes("url") ? "url" : "text"} value={values[field]} onChange={(event) => setValues({ ...values, [field]: event.target.value })} placeholder={field.toLowerCase().includes("url") ? "https://" : ""} /></label>)}<button className="primary-btn">Kaydet</button></form></>;
}

function SiteSettings({ data, run }: { data:MenuData; run:(action:()=>Promise<unknown>,message?:string)=>Promise<void> }) {
  const [general, setGeneral] = useState({
    businessName: data.settings.businessName || "Bear Lounge",
    openingTime: data.settings.openingTime || "09:00",
    closingTime: data.settings.closingTime || "02:00",
    instagramUrl: data.settings.instagramUrl || "",
  });
  const [branches, setBranches] = useState(() => data.branches.slice(0, 2).map((branch) => ({ ...branch })));
  const contactGroups = [
    { key:"phone" as const, title:"Telefon", type:"tel", placeholder:"05xx xxx xx xx" },
    { key:"reviewUrl" as const, title:"Google Yorum", type:"url", placeholder:"https://g.page/r/.../review" },
    { key:"mapUrl" as const, title:"Konum", type:"url", placeholder:"https://maps.google.com/..." },
  ];
  function updateBranch(index:number, key:"phone"|"reviewUrl"|"mapUrl", value:string) {
    setBranches((current) => current.map((branch, branchIndex) => branchIndex === index ? { ...branch, [key]:value } : branch));
  }
  function submit(event:React.FormEvent) {
    event.preventDefault();
    void run(async () => {
      await api("/api/menu", { method:"PATCH", body:JSON.stringify({ entity:"settings", data:general }) });
      await Promise.all(branches.map((branch) => api("/api/menu", { method:"PATCH", body:JSON.stringify({ entity:"branch", id:branch.id, data:{ phone:branch.phone, reviewUrl:branch.reviewUrl, mapUrl:branch.mapUrl } }) })));
    }, "Site ve şube ayarları kaydedildi");
  }
  return <><PageTitle title="Site Ayarları" note="Genel bilgiler ve iki şubeye ait buton bağlantıları" /><form className="site-settings-stack" onSubmit={submit}>
    <section className="admin-panel general-settings-grid">
      <label>İşletme adı<input value={general.businessName} onChange={(event) => setGeneral({ ...general, businessName:event.target.value })} /></label>
      <label>Açılış saati<input type="time" value={general.openingTime} onChange={(event) => setGeneral({ ...general, openingTime:event.target.value })} /></label>
      <label>Kapanış saati<input type="time" value={general.closingTime} onChange={(event) => setGeneral({ ...general, closingTime:event.target.value })} /></label>
      <label>Instagram bağlantısı<input type="url" value={general.instagramUrl} onChange={(event) => setGeneral({ ...general, instagramUrl:event.target.value })} placeholder="https://instagram.com/..." /></label>
    </section>
    <section className="branch-link-settings">
      <div className="branch-link-heading"><div><span>HIZLI ERİŞİM BUTONLARI</span><h2>Şube bağlantıları</h2></div><p>Her buton için Alan 1 ve Alan 2 ayrı çalışır.</p></div>
      {contactGroups.map((group) => <article className="admin-panel contact-setting-row" key={group.key}>
        <header><span>{group.title}</span><small>2 ayrı alan</small></header>
        <div>{branches.map((branch, index) => <label key={branch.id}><b>Alan {index + 1}</b><small>{branch.name}</small><input type={group.type} value={branch[group.key]} onChange={(event) => updateBranch(index, group.key, event.target.value)} placeholder={group.placeholder} /></label>)}</div>
      </article>)}
    </section>
    <button className="primary-btn site-settings-save" type="submit">Tüm ayarları kaydet</button>
  </form></>;
}

function Branches({ data, patch, create, remove }: { data:MenuData; patch:(entity:string,id:number,values:Record<string,unknown>,message?:string)=>Promise<void>; create:(values:Record<string,unknown>)=>Promise<void>; remove:(target:DeleteTarget)=>void }) {
  const [drafts, setDrafts] = useState<Record<number,Branch>>(() => Object.fromEntries(data.branches.map((branch) => [branch.id, branch])));
  return <><PageTitle title="Şubeler" note="Her şubenin konum, Google yorum ve telefon bağlantılarını yönetin." action={<button className="primary-btn" onClick={() => void create({ name:"Yeni Şube", address:"Adres girin", openingHours:"09:00 - 02:00" })}><Plus size={17} /> Şube ekle</button>} /><div className="branch-admin-grid">{data.branches.map((branch) => { const value = drafts[branch.id] || branch; return <article key={branch.id} className="admin-panel"><label>Şube adı<input value={value.name} onChange={(event) => setDrafts({ ...drafts, [branch.id]: { ...value, name:event.target.value } })} /></label><label>Adres<textarea value={value.address} onChange={(event) => setDrafts({ ...drafts, [branch.id]: { ...value, address:event.target.value } })} /></label><label>Telefon numarası<input type="tel" value={value.phone} onChange={(event) => setDrafts({ ...drafts, [branch.id]: { ...value, phone:event.target.value } })} placeholder="05xx xxx xx xx" /></label><label>Çalışma saatleri<input value={value.openingHours} onChange={(event) => setDrafts({ ...drafts, [branch.id]: { ...value, openingHours:event.target.value } })} /></label><label className="wide">Konum / Yol Tarifi Linki<input type="url" value={value.mapUrl} onChange={(event) => setDrafts({ ...drafts, [branch.id]: { ...value, mapUrl:event.target.value } })} placeholder="https://maps.google.com/..." /></label><label className="wide">Google Yorum Linki<input type="url" value={value.reviewUrl} onChange={(event) => setDrafts({ ...drafts, [branch.id]: { ...value, reviewUrl:event.target.value } })} placeholder="https://g.page/r/.../review" /></label><div className="branch-actions"><span><Switch checked={value.active} onCheckedChange={(checked) => { setDrafts({ ...drafts, [branch.id]: { ...value, active:checked } }); void patch("branch", branch.id, { active:checked }); }} /> Aktif</span><button className="secondary-btn" onClick={() => void patch("branch", branch.id, { name:value.name, address:value.address, openingHours:value.openingHours, mapUrl:value.mapUrl, reviewUrl:value.reviewUrl, phone:value.phone }, "Şube kaydedildi")}>Kaydet</button><button className="icon-danger" onClick={() => remove({ entity:"branch", id:branch.id, name:branch.name })}><Trash2 size={16} /></button></div></article>; })}</div></>;
}
