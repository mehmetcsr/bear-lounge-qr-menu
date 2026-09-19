"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { AtSign, ChevronRight, Clock3, Image as ImageIcon, MapPin, Phone, Search, Star, X } from "lucide-react";
import type { MenuVariant } from "./menu-data";
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogClose } from "@/components/ui/dialog";

export type Category = { id: number; name: string; slug: string; sortOrder: number; active: boolean };
export type Product = { id: number; categoryId: number; name: string; description: string; price: number; variants: MenuVariant[]; image: string; status: "active" | "sold_out" | "hidden"; sortOrder: number };
export type Branch = { id: number; name: string; address: string; mapUrl: string; reviewUrl: string; phone: string; openingHours: string; sortOrder: number; active: boolean };
export type MenuData = { categories: Category[]; products: Product[]; branches: Branch[]; settings: Record<string, string> };

const tr = (value: string) => value.toLocaleLowerCase("tr-TR").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const money = (value: number) => `${new Intl.NumberFormat("tr-TR").format(value)} ₺`;
const routeFor = (branch: Branch) => branch.mapUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(branch.address)}`;
const reviewFor = (branch: Branch) => branch.reviewUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${branch.id === 2 ? "Bear Lounge 2" : "Bear Lounge"}, ${branch.address}`)}`;
type BranchAction = "location" | "phone" | "review";

type ModelContext = { registerTool: (tool: Record<string, unknown>, options?: { signal?: AbortSignal }) => void | Promise<void> };

export default function MenuApp({ initialData }: { initialData: MenuData }) {
  const [data, setData] = useState(initialData);
  const [query, setQuery] = useState("");
  const [preview, setPreview] = useState<Product | null>(null);
  const [branchAction, setBranchAction] = useState<BranchAction | null>(null);
  const [activeCategory, setActiveCategory] = useState(initialData.categories[0]?.slug || "");
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/menu", { signal: controller.signal })
      .then((response) => response.ok ? response.json() : Promise.reject())
      .then((fresh: MenuData) => setData(fresh))
      .catch(() => undefined);
    return () => controller.abort();
  }, []);

  const visibleProducts = useMemo(() => {
    const term = tr(query.trim());
    if (!term) return data.products;
    return data.products.filter((product) => tr(`${product.name} ${product.description} ${product.variants.map((variant) => variant.label).join(" ")}`).includes(term));
  }, [data.products, query]);

  const categories = useMemo(() => data.categories.filter((category) => visibleProducts.some((product) => product.categoryId === category.id)), [data.categories, visibleProducts]);
  const selectedCategory = categories.find((category) => category.slug === activeCategory) || categories[0];

  function goTo(slug: string) {
    setActiveCategory(slug);
  }

  useEffect(() => {
    if (categories.length && !categories.some((category) => category.slug === activeCategory)) setActiveCategory(categories[0].slug);
  }, [activeCategory, categories]);

  useEffect(() => {
    const context = (document as Document & { modelContext?: ModelContext }).modelContext;
    if (!context?.registerTool) return;
    const lifecycle = new AbortController();
    void Promise.resolve(context.registerTool({
      name: "search_bear_lounge_menu",
      title: "Menüde ara",
      description: "Bear Lounge menüsünü ürün adı, açıklama veya seçenek adına göre arar ve görünür sonuçları günceller.",
      inputSchema: { type: "object", properties: { query: { type: "string" } }, required: ["query"], additionalProperties: false },
      annotations: { readOnlyHint: true, untrustedContentHint: false },
      execute(input: unknown) {
        if (typeof input !== "object" || !input || !("query" in input) || typeof (input as { query: unknown }).query !== "string") throw new Error("query metin olarak gereklidir");
        const value = (input as { query: string }).query.slice(0, 80);
        setQuery(value); searchRef.current?.focus();
        const count = data.products.filter((product) => tr(`${product.name} ${product.description}`).includes(tr(value))).length;
        return { query: value, resultCount: count };
      },
    }, { signal: lifecycle.signal })).catch(() => undefined);
    return () => lifecycle.abort();
  }, [data.products]);

  const actionDetails = {
    location: { title: "Hangi şubeye gideceksiniz?", note: "Yol tarifi için şubenizi seçin.", icon: MapPin, cta: "Haritada aç" },
    phone: { title: "Hangi şubeyi arayacaksınız?", note: "Telefon görüşmesi için şubenizi seçin.", icon: Phone, cta: "Şubeyi ara" },
    review: { title: "Hangi şubeyi değerlendireceksiniz?", note: "Google yorumları için şubenizi seçin.", icon: Star, cta: "Yorumları aç" },
  } satisfies Record<BranchAction, { title: string; note: string; icon: typeof MapPin; cta: string }>;

  function branchHref(branch: Branch, action: BranchAction) {
    if (action === "location") return routeFor(branch);
    if (action === "review") return reviewFor(branch);
    const phone = branch.phone || data.settings.phone;
    return phone ? `tel:${phone.replace(/\D/g, "")}` : "";
  }

  return (
    <main className="site-shell" style={{ "--ink": data.settings.primaryColor || "#171717", "--orange": data.settings.accentColor || "#f05a28" } as CSSProperties}>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <span className="eyebrow"><span /> Ankara · Etimesgut</span>
          <h1 id="hero-title"><img className="bear-mark" src="/bear-mark.jpg" alt="" /><strong>BEAR</strong><em>lounge</em></h1>
          <p>Günün her saatine eşlik eden kahveler, serin içecekler ve sıcak lezzetler.</p>
        </div>
        <div className="hero-visual">
          <img src="/bear-menu-hero.jpg" alt="Bear Lounge tost sunumu" fetchPriority="high" />
          <div className="hero-stamp"><b>{data.settings.openingTime || "09:00"}</b><span>—</span><b>{data.settings.closingTime || "02:00"}</b></div>
        </div>
      </section>

      <section className="quick-grid" aria-label="Hızlı erişim">
        <button type="button" className="quick-card" onClick={() => setBranchAction("location")}><MapPin size={21} /><span><b>Konum</b><small>Şube seç · haritada aç</small></span></button>
        <button type="button" className="quick-card" onClick={() => setBranchAction("phone")}><Phone size={21} /><span><b>Telefon</b><small>Şube seç · hemen ara</small></span></button>
        <button type="button" className="quick-card" onClick={() => setBranchAction("review")}><Star size={21} /><span><b>Google Yorum</b><small>Şube seç · değerlendir</small></span></button>
        <a className="quick-card" href={data.settings.instagramUrl || "https://www.google.com/search?q=site%3Ainstagram.com+Bear+Lounge+Etimesgut"} target="_blank" rel="noreferrer"><AtSign size={21} /><span><b>Instagram</b><small>{data.settings.instagramUrl ? "Bizi takip edin" : "Hesabı bul"}</small></span></a>
      </section>

      <section id="menu" className="menu-area">
        <div className="menu-heading">
          <div><span className="eyebrow"><span /> QR Menü</span><h2>Ne istersiniz?</h2></div>
          <label className="search-box"><Search size={20} /><input ref={searchRef} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Latte, tost, çilek ara..." aria-label="Menüde ara" />{query && <button onClick={() => setQuery("")} aria-label="Aramayı temizle"><X size={18} /></button>}</label>
        </div>

        <nav className="category-rail" aria-label="Menü kategorileri" role="tablist">
          <div>
            {categories.map((category) => <button key={category.id} role="tab" aria-selected={selectedCategory?.slug === category.slug} className={selectedCategory?.slug === category.slug ? "active" : ""} onClick={() => goTo(category.slug)}>{category.name}</button>)}
          </div>
        </nav>

        {selectedCategory ? [selectedCategory].map((category) => {
          const products = visibleProducts.filter((product) => product.categoryId === category.id);
          return <section key={category.id} id={category.slug} className="category-section" role="tabpanel">
            <div className="category-title"><div><h3>{category.name}</h3></div><small>{products.length} ürün</small></div>
            <div className="product-grid">
              {products.map((product) => <article key={product.id} className={`product-card ${product.status === "sold_out" ? "sold-out" : ""}`}>
                <div className="product-image">{product.image ? <img src={product.image} alt={product.name} loading="lazy" /> : <div className="product-image-placeholder" aria-label={`${product.name} görsel alanı`}><ImageIcon size={28} strokeWidth={1.3} /></div>}</div>
                <div className="product-copy">
                  <div className="product-line"><h4>{product.name}</h4><b>{money(product.price)}</b></div>
                  {product.description && <p>{product.description}</p>}
                  {!!product.variants.length && <div className="variants">{product.variants.map((variant) => <span key={variant.label}>{variant.label}{variant.price ? ` · ${money(variant.price)}` : ""}</span>)}</div>}
                </div>
                {product.status === "sold_out" && <span className="sold-badge">Tükendi</span>}
                <button className="product-open" aria-label={`${product.name} görselini ve detaylarını aç`} onClick={() => setPreview(product)} />
              </article>)}
            </div>
          </section>;
        }) : <div className="empty-state"><Search size={28} /><h3>Aradığınız ürün bulunamadı</h3><p>Başka bir ürün adı veya içerik deneyin.</p><button onClick={() => setQuery("")}>Aramayı temizle</button></div>}
      </section>

      <section id="subeler" className="branches-section">
        <div className="branch-intro"><span className="eyebrow light"><span /> İki şube, aynı sıcaklık</span><h2>Şubelerimiz</h2><p>Size en yakın Bear Lounge’a yol tarifi alın.</p></div>
        <div className="branch-grid">{data.branches.map((branch) => <article key={branch.id} className="branch-card"><h3>{branch.name}</h3><p>{branch.address}</p><div><Clock3 size={18} /><span>Her gün {data.settings.openingTime && data.settings.closingTime ? `${data.settings.openingTime} - ${data.settings.closingTime}` : branch.openingHours}</span></div><a href={routeFor(branch)} target="_blank" rel="noreferrer">Yol tarifi <span>↗</span></a></article>)}</div>
      </section>

      <footer><a href="#" className="footer-brand"><strong>BEAR</strong><em>lounge</em></a><p>Her gün {data.settings.openingTime || "09:00"} - {data.settings.closingTime || "02:00"}</p></footer>
      <Dialog open={!!preview} onOpenChange={(open) => !open && setPreview(null)}>
        <DialogContent className="product-preview" placement="bottom" showCloseButton={false}>
          {preview && <>
            <DialogClose className="preview-close" aria-label="Kapat"><X size={22} /></DialogClose>
            <div className="preview-image">{preview.image ? <img src={preview.image} alt={preview.name} /> : <div className="preview-placeholder"><ImageIcon size={52} strokeWidth={1} /><span>Görsel henüz eklenmedi</span></div>}</div>
            <div className="preview-info"><span className="preview-category">{data.categories.find((category) => category.id === preview.categoryId)?.name}</span><div className="preview-title"><DialogTitle>{preview.name}</DialogTitle><b>{money(preview.price)}</b></div><DialogDescription>{preview.description || preview.name}</DialogDescription>{!!preview.variants.length && <div className="variants">{preview.variants.map((variant) => <span key={variant.label}>{variant.label}{variant.price ? ` · ${money(variant.price)}` : ""}</span>)}</div>}{preview.status === "sold_out" && <span className="preview-status">Tükendi</span>}</div>
          </>}
        </DialogContent>
      </Dialog>
      <Dialog open={!!branchAction} onOpenChange={(open) => !open && setBranchAction(null)}>
        <DialogContent className="branch-picker" placement="bottom" showCloseButton={false}>
          {branchAction && <>
            <div className="branch-picker-head">
              <span className="branch-picker-icon">{(() => { const Icon = actionDetails[branchAction].icon; return <Icon size={23} />; })()}</span>
              <div><DialogTitle>{actionDetails[branchAction].title}</DialogTitle><DialogDescription>{actionDetails[branchAction].note}</DialogDescription></div>
              <DialogClose className="branch-picker-close" aria-label="Kapat"><X size={20} /></DialogClose>
            </div>
            <div className="branch-picker-list">
              {data.branches.filter((branch) => branch.active).map((branch, index) => {
                const href = branchHref(branch, branchAction);
                return <a key={branch.id} href={href || undefined} target={branchAction === "phone" ? undefined : "_blank"} rel="noreferrer" className={!href ? "is-disabled" : ""} aria-disabled={!href}>
                  <span className="branch-picker-number">0{index + 1}</span>
                  <span className="branch-picker-copy"><b>{branch.name}</b><small>{branch.address}</small>{branchAction === "phone" && <em>{branch.phone || data.settings.phone || "Telefon bilgisi eklenmedi"}</em>}</span>
                  <span className="branch-picker-cta">{actionDetails[branchAction].cta}<ChevronRight size={18} /></span>
                </a>;
              })}
            </div>
          </>}
        </DialogContent>
      </Dialog>
    </main>
  );
}
