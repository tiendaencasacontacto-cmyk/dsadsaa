import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { Search } from "lucide-react";

import { sanityClient, CATALOG_QUERY, urlFor, type CatalogProduct } from "@/lib/sanity";
import { formatBRL } from "@/lib/format";
import { SiteHeader } from "@/components/mondez/SiteHeader";
import { TrustFooter } from "@/components/mondez/TrustFooter";

type SortKey = "recent" | "price-asc" | "price-desc";

const CATEGORY_LABELS: Record<string, string> = {
  sofas: "Sofás",
  mesas: "Mesas",
  cadeiras: "Cadeiras & Poltronas",
  camas: "Camas & Quartos",
  estantes: "Estantes & Buffets",
  iluminacao: "Iluminação",
  decoracao: "Decoração",
};

const ease = [0.76, 0, 0.24, 1] as const;

const Catalog = () => {
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  const q = params.get("q") ?? "";
  const cat = params.get("cat") ?? "all";
  const sort = (params.get("sort") as SortKey) ?? "recent";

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
  }, [products, cat, q, sort]);

  const update = (key: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (value === null || value === "" || value === "all" || value === "recent") next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };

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
        <section className="px-6 py-20 md:px-12 md:py-28 lg:px-20">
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

        {/* Filtros */}
        <section className="sticky top-[68px] z-20 border-y border-ink/10 bg-background/95 backdrop-blur-md">
          <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-4 md:flex-row md:items-center md:justify-between md:px-12">
            {/* Busca */}
            <div className="relative flex items-center md:w-80">
              <Search size={14} strokeWidth={1.4} className="absolute left-3 text-ink/40" />
              <input
                type="text"
                value={q}
                onChange={(e) => update("q", e.target.value)}
                placeholder="Buscar peça…"
                className="w-full border border-ink/15 bg-transparent pl-9 pr-3 py-2.5 font-sans text-xs text-ink placeholder:text-ink/40 outline-none focus:border-brass"
              />
            </div>

            {/* Categorias */}
            <div className="-mx-2 flex flex-1 items-center gap-2 overflow-x-auto px-2 scrollbar-none md:justify-center">
              <button
                onClick={() => update("cat", "all")}
                className={`whitespace-nowrap border px-4 py-2 font-sans text-[10px] uppercase tracking-[0.25em] transition-colors ${
                  cat === "all"
                    ? "border-ink bg-ink text-alabaster"
                    : "border-ink/15 text-ink/60 hover:border-ink/40"
                }`}
              >
                Tudo
              </button>
              {categories.map((c) => (
                <button
                  key={c}
                  onClick={() => update("cat", c)}
                  className={`whitespace-nowrap border px-4 py-2 font-sans text-[10px] uppercase tracking-[0.25em] transition-colors ${
                    cat === c
                      ? "border-ink bg-ink text-alabaster"
                      : "border-ink/15 text-ink/60 hover:border-ink/40"
                  }`}
                >
                  {CATEGORY_LABELS[c] || c}
                </button>
              ))}
            </div>

            {/* Sort */}
            <select
              value={sort}
              onChange={(e) => update("sort", e.target.value)}
              className="border border-ink/15 bg-transparent px-3 py-2.5 font-sans text-[10px] uppercase tracking-[0.25em] text-ink/70 outline-none focus:border-brass"
            >
              <option value="recent">Mais recentes</option>
              <option value="price-asc">Preço: menor → maior</option>
              <option value="price-desc">Preço: maior → menor</option>
            </select>
          </div>
        </section>

        {/* Grid */}
        <section className="px-6 py-16 md:px-12 md:py-20 lg:px-20">
          <div className="mx-auto max-w-7xl">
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
              <ul className="grid grid-cols-1 gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
                {filtered.map((p, i) => {
                  const price = p.promotionalPrice ?? p.price;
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
                            <img
                              src={urlFor(p.mainImage).width(800).height(1000).quality(80).url()}
                              alt={p.mainImage.alt || p.name}
                              loading="lazy"
                              decoding="async"
                              className="h-full w-full object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:scale-[1.04]"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-ink/30">
                              <span className="font-sans text-[10px] tracking-[0.3em]">SEM IMAGEM</span>
                            </div>
                          )}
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
        </section>

        <TrustFooter />
      </main>
    </>
  );
};

export default Catalog;
