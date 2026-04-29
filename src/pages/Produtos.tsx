import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { Search, SlidersHorizontal, X } from "lucide-react";

import { sanityClient, CATALOG_QUERY, urlFor, type CatalogProduct } from "@/lib/sanity";
import { formatBRL } from "@/lib/format";
import { SiteHeader } from "@/components/mondez/SiteHeader";
import { TrustFooter } from "@/components/mondez/TrustFooter";
import { WishlistHeart } from "@/components/product/WishlistHeart";

type SortKey = "recent" | "price-asc" | "price-desc";

const CATEGORY_LABELS: Record<string, string> = {
  sofas: "Sofás",
  mesas: "Mesas",
  cadeiras: "Cadeiras",
  poltronas: "Poltronas",
  "mesas-centro": "Mesas Centro & Laterais",
  estantes: "Estantes & Aparadores",
  banquetas: "Banquetas",
  camas: "Camas & Quartos",
  iluminacao: "Iluminação",
  decoracao: "Decoração",
};

const PRICE_RANGES: { id: string; label: string; min: number; max: number }[] = [
  { id: "0-2000", label: "Até R$ 2.000", min: 0, max: 2000 },
  { id: "2000-5000", label: "R$ 2.000 — 5.000", min: 2000, max: 5000 },
  { id: "5000-10000", label: "R$ 5.000 — 10.000", min: 5000, max: 10000 },
  { id: "10000-99999999", label: "Acima de R$ 10.000", min: 10000, max: 99999999 },
];

const ease = [0.76, 0, 0.24, 1] as const;

const Catalog = () => {
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const q = params.get("q") ?? "";
  const cat = params.get("cat") ?? "all";
  const sort = (params.get("sort") as SortKey) ?? "recent";
  const priceRange = params.get("price") ?? "all";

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

  const categories = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => p.category && set.add(p.category));
    return Array.from(set);
  }, [products]);

  const filtered = useMemo(() => {
    let list = [...products];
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
  }, [products, cat, q, sort, priceRange]);

  const update = (key: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (value === null || value === "" || value === "all" || value === "recent") next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };

  const clearAll = () => {
    setParams(new URLSearchParams(), { replace: true });
  };

  const activeFilters = [cat !== "all", priceRange !== "all", q.trim().length > 0].filter(Boolean).length;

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
        {/* Hero */}
        <section className="px-6 py-16 md:px-12 md:py-24 lg:px-20">
          <div className="mx-auto max-w-7xl">
            <p className="font-sans text-[10px] tracking-[0.4em] text-brass">— CATÁLOGO</p>
            <h1
              className="mt-4 font-serif text-5xl md:text-7xl font-light leading-[1.05] text-ink"
              style={{ fontFamily: '"Playfair Display", serif' }}
            >
              A curadoria <span className="italic text-brass">completa.</span>
            </h1>
            <p className="mt-8 max-w-xl font-sans text-sm font-light leading-relaxed text-ink/60">
              Peças autorais à pronta entrega, selecionadas com obsessão por proporção, material e tempo.
            </p>
          </div>
        </section>

        {/* Layout: sidebar + grid */}
        <section className="px-6 pb-20 md:px-12 lg:px-20">
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 lg:grid-cols-[260px_1fr]">
            {/* SIDEBAR DE FILTROS (desktop) */}
            <aside className="hidden lg:block">
              <div className="sticky top-28 space-y-10 border-r border-ink/10 pr-8">
                <div className="flex items-center justify-between">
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

                {/* Categoria */}
                <div>
                  <p className="font-sans text-[10px] uppercase tracking-[0.3em] text-ink/40 mb-3">Categoria</p>
                  <ul className="space-y-2">
                    <li>
                      <button
                        onClick={() => update("cat", "all")}
                        className={`text-left font-sans text-xs transition-colors ${
                          cat === "all" ? "text-brass" : "text-ink/70 hover:text-ink"
                        }`}
                      >
                        Tudo
                      </button>
                    </li>
                    {categories.map((c) => (
                      <li key={c}>
                        <button
                          onClick={() => update("cat", c)}
                          className={`text-left font-sans text-xs transition-colors ${
                            cat === c ? "text-brass" : "text-ink/70 hover:text-ink"
                          }`}
                        >
                          {CATEGORY_LABELS[c] || c}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Faixa de preço */}
                <div>
                  <p className="font-sans text-[10px] uppercase tracking-[0.3em] text-ink/40 mb-3">Faixa de preço</p>
                  <ul className="space-y-2">
                    <li>
                      <button
                        onClick={() => update("price", "all")}
                        className={`text-left font-sans text-xs transition-colors ${
                          priceRange === "all" ? "text-brass" : "text-ink/70 hover:text-ink"
                        }`}
                      >
                        Todas
                      </button>
                    </li>
                    {PRICE_RANGES.map((r) => (
                      <li key={r.id}>
                        <button
                          onClick={() => update("price", r.id)}
                          className={`text-left font-sans text-xs transition-colors ${
                            priceRange === r.id ? "text-brass" : "text-ink/70 hover:text-ink"
                          }`}
                        >
                          {r.label}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </aside>

            {/* COLUNA PRINCIPAL */}
            <div>
              {/* Toolbar */}
              <div className="mb-10 flex items-center justify-between gap-4 border-b border-ink/10 pb-4">
                <button
                  onClick={() => setMobileFiltersOpen(true)}
                  className="lg:hidden inline-flex items-center gap-2 font-sans text-[10px] uppercase tracking-[0.3em] text-ink/70"
                >
                  <SlidersHorizontal size={14} strokeWidth={1.4} /> Filtros{activeFilters > 0 ? ` (${activeFilters})` : ""}
                </button>
                <p className="hidden lg:block font-sans text-[10px] uppercase tracking-[0.3em] text-ink/50">
                  {status === "ready" ? `${filtered.length} peças` : "—"}
                </p>
                <select
                  value={sort}
                  onChange={(e) => update("sort", e.target.value)}
                  className="border-b border-ink/15 bg-transparent py-1 font-sans text-[10px] uppercase tracking-[0.25em] text-ink/70 outline-none focus:border-brass"
                >
                  <option value="recent">Mais recentes</option>
                  <option value="price-asc">Preço: menor → maior</option>
                  <option value="price-desc">Preço: maior → menor</option>
                </select>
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
              </div>
            )}

            {status === "ready" && filtered.length > 0 && (
                <ul className="grid grid-cols-1 gap-x-6 gap-y-14 sm:grid-cols-2 xl:grid-cols-3">
                {filtered.map((p, i) => {
                  const price = p.promotionalPrice ?? p.price;
                    const hasSecondary = !!p.secondaryImage?.asset;
                  return (
                    <motion.li
                      key={p._id}
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.6, ease, delay: Math.min(i * 0.05, 0.4) }}
                    >
                        <Link to={`/produto/${p.slug.current}`} className="group block">
                          <div className="relative aspect-[4/5] w-full overflow-hidden bg-secondary">
                          {p.mainImage?.asset ? (
                              <>
                                <img
                                  src={urlFor(p.mainImage).width(800).height(1000).quality(80).url()}
                                  alt={p.mainImage.alt || p.name}
                                  loading="lazy"
                                  decoding="async"
                                  className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-[400ms] ease-out ${
                                    hasSecondary ? "group-hover:opacity-0" : ""
                                  }`}
                                />
                                {hasSecondary && (
                                  <img
                                    src={urlFor(p.secondaryImage!).width(800).height(1000).quality(80).url()}
                                    alt={p.secondaryImage!.alt || `${p.name} — alternativa`}
                                    loading="lazy"
                                    decoding="async"
                                    className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-[400ms] ease-out group-hover:opacity-100"
                                  />
                                )}
                              </>
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-ink/30">
                              <span className="font-sans text-[10px] tracking-[0.3em]">SEM IMAGEM</span>
                            </div>
                          )}
                            <div className="absolute right-3 top-3 z-10">
                              <WishlistHeart productId={p._id} productName={p.name} />
                            </div>
                        </div>
                        <div className="mt-5 flex items-start justify-between gap-4">
                          <div>
                            {p.category && (
                              <p className="font-sans text-[10px] uppercase tracking-[0.3em] text-brass">
                                {CATEGORY_LABELS[p.category] || p.category}
                              </p>
                            )}
                            <h3
                              className="mt-2 font-serif text-xl font-light text-ink leading-tight"
                              style={{ fontFamily: '"Playfair Display", serif' }}
                            >
                              {p.name}
                            </h3>
                          </div>
                          {price != null && (
                            <p className="whitespace-nowrap font-sans text-sm text-ink/80">
                              {formatBRL(price)}
                            </p>
                          )}
                        </div>
                      </Link>
                    </motion.li>
                  );
                })}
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
              className="absolute right-0 top-0 h-full w-[85%] max-w-sm bg-background p-6 overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-ink/10 pb-4 mb-6">
                <p className="font-sans text-[10px] uppercase tracking-[0.4em] text-brass">— Filtros</p>
                <button onClick={() => setMobileFiltersOpen(false)} aria-label="Fechar">
                  <X size={18} strokeWidth={1.2} />
                </button>
              </div>
              <div className="space-y-8">
                <div>
                  <p className="font-sans text-[10px] uppercase tracking-[0.3em] text-ink/40 mb-3">Categoria</p>
                  <ul className="space-y-2">
                    <li>
                      <button onClick={() => update("cat", "all")} className={`font-sans text-sm ${cat === "all" ? "text-brass" : "text-ink/70"}`}>Tudo</button>
                    </li>
                    {categories.map((c) => (
                      <li key={c}>
                        <button onClick={() => update("cat", c)} className={`font-sans text-sm ${cat === c ? "text-brass" : "text-ink/70"}`}>{CATEGORY_LABELS[c] || c}</button>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="font-sans text-[10px] uppercase tracking-[0.3em] text-ink/40 mb-3">Preço</p>
                  <ul className="space-y-2">
                    <li><button onClick={() => update("price", "all")} className={`font-sans text-sm ${priceRange === "all" ? "text-brass" : "text-ink/70"}`}>Todas</button></li>
                    {PRICE_RANGES.map((r) => (
                      <li key={r.id}><button onClick={() => update("price", r.id)} className={`font-sans text-sm ${priceRange === r.id ? "text-brass" : "text-ink/70"}`}>{r.label}</button></li>
                    ))}
                  </ul>
                </div>
                {activeFilters > 0 && (
                  <button onClick={clearAll} className="w-full border border-ink/20 py-3 font-sans text-[10px] uppercase tracking-[0.3em] text-ink hover:bg-ink hover:text-alabaster transition-colors">
                    Limpar filtros
                  </button>
                )}
              </div>
            </aside>
          </div>
        )}

        <TrustFooter />
      </main>
    </>
  );
};

export default Catalog;
