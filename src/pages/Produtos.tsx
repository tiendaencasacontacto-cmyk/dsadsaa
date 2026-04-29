import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { Search, SlidersHorizontal, X, ChevronRight } from "lucide-react";

import { sanityClient, CATALOG_QUERY, type CatalogProduct } from "@/lib/sanity";
import { SiteHeader } from "@/components/mondez/SiteHeader";
import { SiteFooter } from "@/components/mondez/SiteFooter";
import { ProductCard } from "@/components/product/ProductCard";

type SortKey = "recent" | "price-asc" | "price-desc";

const CATEGORY_LABELS: Record<string, string> = {
  sofas: "Sofás",
  cadeiras: "Cadeiras",
  mesas: "Mesas",
  poltronas: "Poltronas",
  "mesas-centro": "Mesas Centro & Laterais",
  estantes: "Estantes & Aparadores",
  banquetas: "Banquetas",
  camas: "Camas & Quartos",
  iluminacao: "Iluminação",
  decoracao: "Decoração",
};

// Ordem fixa de categorias na sidebar (padrão de loja de luxo).
const CATEGORY_ORDER = [
  "sofas",
  "cadeiras",
  "mesas",
  "poltronas",
  "mesas-centro",
  "estantes",
  "banquetas",
];

const PRICE_RANGES = [
  { id: "0-2000", label: "Até R$ 2.000", min: 0, max: 2000 },
  { id: "2000-5000", label: "R$ 2.000 — 5.000", min: 2000, max: 5000 },
  { id: "5000-10000", label: "R$ 5.000 — 10.000", min: 5000, max: 10000 },
  { id: "10000-99999999", label: "Acima de R$ 10.000", min: 10000, max: 99999999 },
];

const FINISHES = [
  { id: "madeira", label: "Madeira", color: "#8B5A2B" },
  { id: "metal", label: "Metal", color: "#A38A58" },
  { id: "tecido", label: "Tecido", color: "#D9CFC1" },
];

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "recent", label: "Relevância" },
  { value: "price-asc", label: "Menor preço" },
  { value: "price-desc", label: "Maior preço" },
];

const ease = [0.76, 0, 0.24, 1] as const;

// ----- Mockups (mostrados se Sanity vier vazio) -----
const MOCK_PRODUCTS: CatalogProduct[] = [
  { _id: "m-1", name: "Sofá Modular Grasse", slug: { current: "mock-sofa-grasse" }, category: "sofas", price: 18900 },
  { _id: "m-2", name: "Mesa de Jantar Tavora", slug: { current: "mock-mesa-tavora" }, category: "mesas", price: 12450 },
  { _id: "m-3", name: "Poltrona Aurora", slug: { current: "mock-poltrona-aurora" }, category: "poltronas", price: 7890 },
  { _id: "m-4", name: "Cadeira Belga Linho", slug: { current: "mock-cadeira-belga" }, category: "cadeiras", price: 2480 },
  { _id: "m-5", name: "Aparador Castelão", slug: { current: "mock-aparador-castelao" }, category: "estantes", price: 9650 },
  { _id: "m-6", name: "Mesa de Centro Lis", slug: { current: "mock-mesa-centro-lis" }, category: "mesas-centro", price: 4320 },
  { _id: "m-7", name: "Banqueta Caravela", slug: { current: "mock-banqueta-caravela" }, category: "banquetas", price: 1890 },
  { _id: "m-8", name: "Sofá 3L Praiano", slug: { current: "mock-sofa-praiano" }, category: "sofas", price: 14200 },
  { _id: "m-9", name: "Mesa Lateral Orvalho", slug: { current: "mock-mesa-orvalho" }, category: "mesas-centro", price: 2890 },
];

const Catalog = () => {
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const q = params.get("q") ?? "";
  const cat = params.get("cat") ?? "all";
  const sort = (params.get("sort") as SortKey) ?? "recent";
  const priceRange = params.get("price") ?? "all";
  const finish = params.get("finish") ?? "all";

  useEffect(() => {
    let cancelled = false;
    setStatus("loading");
    sanityClient
      .fetch<CatalogProduct[]>(CATALOG_QUERY)
      .then((data) => {
        if (cancelled) return;
        setProducts(data || []);
        setStatus("ready");
      })
      .catch((err) => {
        console.error("[Sanity] catalog fetch failed", err);
        if (!cancelled) setStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const isEmpty = status === "ready" && products.length === 0;
  const sourceList = isEmpty ? MOCK_PRODUCTS : products;

  // Categorias visíveis = união da ordem fixa + descobertas no Sanity
  const categories = useMemo(() => {
    const found = new Set<string>();
    sourceList.forEach((p) => p.category && found.add(p.category));
    const ordered: string[] = [];
    CATEGORY_ORDER.forEach((c) => {
      if (found.has(c)) ordered.push(c);
    });
    Array.from(found).forEach((c) => {
      if (!ordered.includes(c)) ordered.push(c);
    });
    return ordered;
  }, [sourceList]);

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    sourceList.forEach((p) => {
      if (p.category) map.set(p.category, (map.get(p.category) || 0) + 1);
    });
    return map;
  }, [sourceList]);

  const filtered = useMemo(() => {
    let list = [...sourceList];
    if (cat !== "all") list = list.filter((p) => p.category === cat);
    if (priceRange !== "all") {
      const r = PRICE_RANGES.find((x) => x.id === priceRange);
      if (r) {
        list = list.filter((p) => {
          const pr = p.promotionalPrice ?? p.price;
          if (pr == null) return false;
          return pr >= r.min && pr <= r.max;
        });
      }
    }
    // 'finish' é visual-only por agora (sem campo no schema do produto base) — não filtra.
    if (q.trim()) {
      const t = q.toLowerCase();
      list = list.filter((p) => p.name.toLowerCase().includes(t));
    }
    if (sort === "price-asc") {
      list.sort((a, b) => (a.promotionalPrice ?? a.price ?? Infinity) - (b.promotionalPrice ?? b.price ?? Infinity));
    } else if (sort === "price-desc") {
      list.sort((a, b) => (b.promotionalPrice ?? b.price ?? -Infinity) - (a.promotionalPrice ?? a.price ?? -Infinity));
    }
    return list;
  }, [sourceList, cat, q, sort, priceRange]);

  const update = (key: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (value === null || value === "" || value === "all" || value === "recent") next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };

  const clearAll = () => setParams(new URLSearchParams(), { replace: true });

  const activeFilters = [
    cat !== "all",
    priceRange !== "all",
    finish !== "all",
    q.trim().length > 0,
  ].filter(Boolean).length;

  const FilterSections = (
    <div className="space-y-10">
      {/* Busca */}
      <div>
        <p className="font-sans text-[10px] uppercase tracking-[0.3em] text-ink/40 mb-3">Busca</p>
        <div className="relative flex items-center">
          <Search size={12} strokeWidth={1.4} className="absolute left-2 text-ink/40" />
          <input
            type="text"
            value={q}
            onChange={(e) => update("q", e.target.value)}
            placeholder="Procurar peça…"
            className="w-full border-b border-ink/15 bg-transparent pl-7 pr-2 py-2 font-sans text-xs text-ink placeholder:text-ink/40 outline-none focus:border-brass"
          />
        </div>
      </div>

      {/* Categorias */}
      <div>
        <p className="font-sans text-[10px] uppercase tracking-[0.3em] text-ink/40 mb-4">Categorias</p>
        <ul className="divide-y divide-ink/[0.06]">
          <li>
            <button
              onClick={() => update("cat", "all")}
              className={`flex w-full items-center justify-between py-2.5 font-sans text-xs transition-colors ${
                cat === "all" ? "text-brass" : "text-ink/75 hover:text-ink"
              }`}
            >
              <span>Tudo</span>
              <span className="text-ink/30">{sourceList.length}</span>
            </button>
          </li>
          {categories.map((c) => (
            <li key={c}>
              <button
                onClick={() => update("cat", c)}
                className={`flex w-full items-center justify-between py-2.5 font-sans text-xs transition-colors ${
                  cat === c ? "text-brass" : "text-ink/75 hover:text-ink"
                }`}
              >
                <span>{CATEGORY_LABELS[c] || c}</span>
                <span className="text-ink/30">{counts.get(c) || 0}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Preço */}
      <div>
        <p className="font-sans text-[10px] uppercase tracking-[0.3em] text-ink/40 mb-4">Preço</p>
        <ul className="space-y-2.5">
          {[{ id: "all", label: "Todas as faixas" }, ...PRICE_RANGES].map((r) => {
            const checked = priceRange === r.id;
            return (
              <li key={r.id}>
                <button
                  onClick={() => update("price", r.id)}
                  className="group flex w-full items-center gap-3 text-left"
                >
                  <span
                    aria-hidden
                    className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center border transition-colors ${
                      checked ? "border-brass bg-brass" : "border-ink/25 group-hover:border-ink/50"
                    }`}
                  >
                    {checked && <span className="h-1.5 w-1.5 bg-alabaster" />}
                  </span>
                  <span className={`font-sans text-xs transition-colors ${checked ? "text-ink" : "text-ink/70 group-hover:text-ink"}`}>
                    {r.label}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Acabamentos */}
      <div>
        <p className="font-sans text-[10px] uppercase tracking-[0.3em] text-ink/40 mb-4">Acabamentos</p>
        <div className="flex items-center gap-3">
          <button
            onClick={() => update("finish", "all")}
            className={`font-sans text-[10px] uppercase tracking-[0.25em] transition-colors ${
              finish === "all" ? "text-brass" : "text-ink/50 hover:text-ink"
            }`}
          >
            Todos
          </button>
          {FINISHES.map((f) => {
            const active = finish === f.id;
            return (
              <button
                key={f.id}
                onClick={() => update("finish", f.id)}
                aria-label={f.label}
                title={f.label}
                className={`relative h-7 w-7 rounded-full border transition-all ${
                  active ? "border-brass ring-2 ring-brass/30 scale-110" : "border-ink/20 hover:border-ink/40"
                }`}
                style={{ backgroundColor: f.color }}
              />
            );
          })}
        </div>
        {finish !== "all" && (
          <p className="mt-3 font-sans text-[10px] uppercase tracking-[0.25em] text-ink/40">
            Selecionado: <span className="text-ink">{FINISHES.find((f) => f.id === finish)?.label}</span>
          </p>
        )}
      </div>
    </div>
  );

  return (
    <>
      <Helmet>
        <title>Catálogo Mondez Mobiliário · Peças à Pronta Entrega</title>
        <meta
          name="description"
          content="Explore o catálogo de mobiliário de alto padrão Mondez. Sofás, mesas, cadeiras e mais — à pronta entrega na Serra Gaúcha."
        />
        <link rel="canonical" href={typeof window !== "undefined" ? `${window.location.origin}/produtos` : undefined} />
      </Helmet>

      <SiteHeader />

      <main className="bg-background text-ink">
        {/* Cabeçalho com Breadcrumbs */}
        <section className="border-b border-ink/8 px-6 pt-10 pb-8 md:px-12 lg:px-20">
          <div className="mx-auto max-w-7xl">
            <nav aria-label="Breadcrumbs" className="flex items-center gap-2 font-sans text-[10px] uppercase tracking-[0.3em] text-ink/50">
              <Link to="/" className="hover:text-brass transition-colors">Início</Link>
              <ChevronRight size={12} strokeWidth={1.2} className="text-ink/30" />
              <span className="text-ink">Catálogo</span>
              {cat !== "all" && (
                <>
                  <ChevronRight size={12} strokeWidth={1.2} className="text-ink/30" />
                  <span className="text-brass">{CATEGORY_LABELS[cat] || cat}</span>
                </>
              )}
            </nav>

            <div className="mt-6 flex items-end justify-between gap-6 flex-wrap">
              <div>
                <p className="font-sans text-[10px] tracking-[0.4em] text-brass">— CATÁLOGO</p>
                <h1
                  className="mt-3 font-serif text-4xl md:text-6xl font-light leading-[1.05] text-ink"
                  style={{ fontFamily: '"Playfair Display", serif' }}
                >
                  {cat !== "all" ? CATEGORY_LABELS[cat] || cat : (
                    <>A curadoria <span className="italic text-brass">completa.</span></>
                  )}
                </h1>
              </div>

              {/* Sort dropdown */}
              <div className="flex items-center gap-3 font-sans text-[10px] uppercase tracking-[0.25em] text-ink/60">
                <label htmlFor="sort">Ordenar por:</label>
                <select
                  id="sort"
                  value={sort}
                  onChange={(e) => update("sort", e.target.value)}
                  className="border-b border-ink/20 bg-transparent py-1 pr-1 text-ink outline-none focus:border-brass"
                >
                  {SORT_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </section>

        {isEmpty && (
          <div className="border-b border-brass/30 bg-brass/5">
            <div className="mx-auto max-w-7xl px-6 py-3 md:px-12 lg:px-20">
              <p className="font-sans text-[10px] uppercase tracking-[0.3em] text-brass">
                Pré-visualização · Catálogo Sanity vazio. Mostrando 9 peças mock para visualização da estrutura.
              </p>
            </div>
          </div>
        )}

        {/* Layout 25% / 75% */}
        <section className="px-6 py-10 md:px-12 md:py-14 lg:px-20">
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 lg:grid-cols-[260px_1fr] lg:gap-14">
            {/* SIDEBAR (desktop) */}
            <aside className="hidden lg:block">
              <div className="sticky top-28 border-r border-ink/[0.07] pr-8">
                <div className="flex items-center justify-between mb-8">
                  <p className="font-sans text-[10px] uppercase tracking-[0.4em] text-brass">— Filtros</p>
                  {activeFilters > 0 && (
                    <button
                      onClick={clearAll}
                      className="font-sans text-[10px] uppercase tracking-[0.25em] text-ink/50 hover:text-brass"
                    >
                      Limpar
                    </button>
                  )}
                </div>
                {FilterSections}
              </div>
            </aside>

            {/* GRID */}
            <div>
              {/* Toolbar mobile + contagem */}
              <div className="mb-8 flex items-center justify-between gap-4 border-b border-ink/10 pb-4">
                <button
                  onClick={() => setMobileFiltersOpen(true)}
                  className="lg:hidden inline-flex items-center gap-2 font-sans text-[10px] uppercase tracking-[0.3em] text-ink/70"
                >
                  <SlidersHorizontal size={14} strokeWidth={1.4} />
                  Filtrar{activeFilters > 0 ? ` (${activeFilters})` : ""}
                </button>
                <p className="font-sans text-[10px] uppercase tracking-[0.3em] text-ink/50 ml-auto">
                  {status === "loading" ? "—" : `${filtered.length} ${filtered.length === 1 ? "peça" : "peças"}`}
                </p>
              </div>

              {status === "loading" && (
                <p className="py-20 text-center font-sans text-[10px] tracking-[0.4em] text-ink/40">
                  CARREGANDO CATÁLOGO…
                </p>
              )}

              {status === "error" && (
                <p className="py-20 text-center font-sans text-sm text-ink/60">
                  Não foi possível carregar o catálogo. Tente novamente em instantes.
                </p>
              )}

              {status === "ready" && filtered.length === 0 && (
                <div className="py-24 text-center">
                  <p className="font-sans text-[10px] tracking-[0.4em] text-brass">— NADA POR AQUI</p>
                  <h2
                    className="mt-4 font-serif text-2xl md:text-3xl text-ink font-light"
                    style={{ fontFamily: '"Playfair Display", serif' }}
                  >
                    Nenhuma peça encontrada.
                  </h2>
                  <p className="mt-3 font-sans text-sm text-ink/60">
                    Ajuste os filtros ou fale com um consultor.
                  </p>
                  <button
                    onClick={clearAll}
                    className="mt-6 border border-ink px-6 py-3 font-sans text-[10px] uppercase tracking-[0.3em] text-ink hover:bg-ink hover:text-alabaster transition-colors"
                  >
                    Limpar filtros
                  </button>
                </div>
              )}

              {status === "ready" && filtered.length > 0 && (
                <ul className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 xl:grid-cols-3">
                  {filtered.map((p, i) => (
                    <li key={p._id}>
                      <ProductCard
                        product={p}
                        index={i}
                        categoryLabel={p.category ? CATEGORY_LABELS[p.category] : undefined}
                      />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>

        {/* MOBILE FILTERS DRAWER */}
        {mobileFiltersOpen && (
          <div className="fixed inset-0 z-50 lg:hidden" onClick={() => setMobileFiltersOpen(false)}>
            <div className="absolute inset-0 bg-ink/60 backdrop-blur-sm" />
            <aside
              className="absolute right-0 top-0 h-full w-[85%] max-w-sm bg-background overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="sticky top-0 z-10 flex items-center justify-between border-b border-ink/10 bg-background p-6">
                <p className="font-sans text-[10px] uppercase tracking-[0.4em] text-brass">— Filtros</p>
                <button onClick={() => setMobileFiltersOpen(false)} aria-label="Fechar">
                  <X size={18} strokeWidth={1.2} />
                </button>
              </div>
              <div className="p-6">
                {FilterSections}
                {activeFilters > 0 && (
                  <button
                    onClick={() => {
                      clearAll();
                      setMobileFiltersOpen(false);
                    }}
                    className="mt-10 w-full border border-ink/20 py-3 font-sans text-[10px] uppercase tracking-[0.3em] text-ink hover:bg-ink hover:text-alabaster transition-colors"
                  >
                    Limpar filtros
                  </button>
                )}
                <button
                  onClick={() => setMobileFiltersOpen(false)}
                  className="mt-3 w-full bg-ink py-3 font-sans text-[10px] uppercase tracking-[0.3em] text-alabaster hover:bg-brass transition-colors"
                >
                  Aplicar ({filtered.length})
                </button>
              </div>
            </aside>
          </div>
        )}

        <SiteFooter />
      </main>
    </>
  );
};

// ---------- Card de produto ----------
interface CardProps {
  product: CatalogProduct;
  index: number;
  isMock?: boolean;
}

// Paleta de placeholders (gradientes alabaster/brass) para mockups elegantes.
const MOCK_GRADIENTS = [
  "linear-gradient(135deg, #E8DFCB 0%, #B89E73 100%)",
  "linear-gradient(135deg, #D9CFC1 0%, #5C3A21 100%)",
  "linear-gradient(135deg, #F4F3EF 0%, #A38A58 100%)",
  "linear-gradient(135deg, #C8B79A 0%, #1A1411 100%)",
  "linear-gradient(135deg, #E0D6C2 0%, #8B5A2B 100%)",
  "linear-gradient(135deg, #BFAE8B 0%, #2A1F12 100%)",
];

const ProductCard = ({ product, index, isMock }: CardProps) => {
  const price = product.promotionalPrice ?? product.price;
  const installment = price ? price / 10 : 0;
  const hasSecondary = !!product.secondaryImage?.asset;
  const hasMain = !!product.mainImage?.asset;

  return (
    <motion.li
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease, delay: Math.min(index * 0.04, 0.4) }}
    >
      <Link
        to={isMock ? "#" : `/produto/${product.slug.current}`}
        onClick={(e) => isMock && e.preventDefault()}
        className={`group block ${isMock ? "cursor-default" : ""}`}
      >
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-secondary">
          {hasMain ? (
            <>
              <img
                src={urlFor(product.mainImage!).width(800).height(1000).quality(80).url()}
                alt={product.mainImage!.alt || product.name}
                loading="lazy"
                decoding="async"
                className={`absolute inset-0 h-full w-full object-cover transition-all duration-[700ms] ease-[cubic-bezier(0.76,0,0.24,1)] ${
                  hasSecondary ? "group-hover:opacity-0" : "group-hover:scale-[1.04]"
                }`}
              />
              {hasSecondary && (
                <img
                  src={urlFor(product.secondaryImage!).width(800).height(1000).quality(80).url()}
                  alt={product.secondaryImage!.alt || `${product.name} — alternativa`}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-[600ms] ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:opacity-100"
                />
              )}
            </>
          ) : (
            // Placeholder elegante (mockup ou produto sem imagem)
            <div
              className="absolute inset-0 flex items-end p-5"
              style={{ backgroundImage: MOCK_GRADIENTS[index % MOCK_GRADIENTS.length] }}
            >
              <span className="font-sans text-[10px] uppercase tracking-[0.3em] text-alabaster/80">
                Mockup · {product.category && (CATEGORY_LABELS[product.category] || product.category)}
              </span>
            </div>
          )}

          <div className="absolute right-3 top-3 z-10">
            <WishlistHeart productId={product._id} productName={product.name} />
          </div>

          {/* Selo pronta entrega */}
          {!isMock && (
            <span className="absolute left-3 top-3 z-10 inline-flex items-center gap-1.5 bg-alabaster/90 px-2.5 py-1 backdrop-blur-sm font-sans text-[9px] uppercase tracking-[0.25em] text-emerald-700">
              <span className="h-1 w-1 rounded-full bg-emerald-600" />
              Pronta entrega
            </span>
          )}
        </div>

        {/* Info */}
        <div className="mt-5">
          {product.category && (
            <p className="font-sans text-[10px] uppercase tracking-[0.3em] text-brass">
              {CATEGORY_LABELS[product.category] || product.category}
            </p>
          )}
          <h3
            className="mt-2 font-serif text-xl font-light text-ink leading-tight"
            style={{ fontFamily: '"Playfair Display", serif' }}
          >
            {product.name}
          </h3>
          {price != null && (
            <div className="mt-3">
              <p className="font-sans text-base text-ink">
                <span className="font-medium">{formatBRL(price)}</span>
                <span className="text-ink/40 font-light"> à vista</span>
              </p>
              <p className="mt-1 font-sans text-[11px] text-ink/45">
                ou 10x de {formatBRL(installment)} sem juros
              </p>
            </div>
          )}
        </div>
      </Link>
    </motion.li>
  );
};

export default Catalog;