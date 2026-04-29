import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, X, Heart } from "lucide-react";
import logoLight from "@/assets/mondez-logo-full.webp";
import logoDark from "@/assets/mondez-logo-dark.png";
import { useWishlist } from "@/hooks/use-wishlist";

interface Props {
  /** light = bg alabaster (default). transparent = sobreposto a hero (apenas Home topo). dark = logo preto (catálogo/produto). */
  variant?: "light" | "transparent" | "dark";
}

const COLLECTIONS: { label: string; cat: string; desc: string }[] = [
  { label: "Sofás", cat: "sofas", desc: "Modulares, retrô e clássicos." },
  { label: "Cadeiras", cat: "cadeiras", desc: "Estofadas, jantar e escritório." },
  { label: "Mesas", cat: "mesas", desc: "Jantar, jardim e bistrô." },
  { label: "Poltronas", cat: "poltronas", desc: "Lounge, leitura e clássicas." },
  { label: "Mesas de Centro & Laterais", cat: "mesas-centro", desc: "Mármore, madeira, metal." },
  { label: "Estantes & Aparadores", cat: "estantes", desc: "Buffets, racks, cristaleiras." },
  { label: "Banquetas", cat: "banquetas", desc: "Bancada, bistrô e bar." },
];

/**
 * Header global Mondez — sticky, alabaster, logo + mega menu textual + busca + wishlist.
 */
export const SiteHeader = ({ variant = "light" }: Props) => {
  const navigate = useNavigate();
  const [searchOpen, setSearchOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [q, setQ] = useState("");
  const closeTimer = useRef<number | null>(null);
  const { count } = useWishlist();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSearchOpen(false);
        setMegaOpen(false);
      }
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const term = q.trim();
    if (!term) return;
    setSearchOpen(false);
    navigate(`/produtos?q=${encodeURIComponent(term)}`);
  };

  const isTransparent = variant === "transparent";
  const textBase = isTransparent ? "text-alabaster/80" : "text-ink/70";
  const textHover = "hover:text-brass";
  const bg = isTransparent ? "bg-transparent" : "bg-background/95";
  const border = isTransparent ? "border-transparent" : "border-brass/30";

  const openMega = () => {
    if (closeTimer.current) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    setMegaOpen(true);
  };
  const scheduleCloseMega = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setMegaOpen(false), 120);
  };

  return (
    <header
      className={`sticky top-0 z-40 w-full border-b ${border} ${bg} backdrop-blur-md transition-colors`}
      onMouseLeave={scheduleCloseMega}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 py-4 md:px-10 md:py-5">
        <Link to="/" aria-label="Mondez Mobiliário — Início" className="flex items-center">
          <img src={variant === "transparent" ? logoLight : logoDark} alt="Mondez Mobiliário" className="h-9 md:h-11 w-auto" />
        </Link>

        <nav className="hidden items-center gap-10 md:flex">
          <Link
            to="/produtos"
            className={`font-sans text-[10px] uppercase tracking-[0.3em] transition-colors ${textBase} ${textHover}`}
          >
            Catálogo
          </Link>
          <button
            type="button"
            onMouseEnter={openMega}
            onFocus={openMega}
            onClick={() => setMegaOpen((v) => !v)}
            aria-expanded={megaOpen}
            aria-haspopup="true"
            className={`font-sans text-[10px] uppercase tracking-[0.3em] transition-colors ${textBase} ${textHover}`}
          >
            Coleções
          </button>
          <a
            href="https://wa.me/555499923786"
            target="_blank"
            rel="noopener noreferrer"
            className={`font-sans text-[10px] uppercase tracking-[0.3em] text-brass transition-colors hover:text-ink`}
          >
            Consultoria
          </a>
        </nav>

        <div className="flex items-center gap-5">
          {/* Busca ghost */}
          <form
            onSubmit={submit}
            className={`hidden md:flex items-center gap-2 border-b ${
              isTransparent ? "border-alabaster/30" : "border-ink/15"
            } pb-1 focus-within:border-brass transition-colors`}
          >
            <Search size={14} strokeWidth={1.4} className={textBase} />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Buscar"
              className={`w-28 lg:w-40 bg-transparent font-sans text-[11px] tracking-[0.15em] outline-none placeholder:${
                isTransparent ? "text-alabaster/40" : "text-ink/40"
              } ${isTransparent ? "text-alabaster" : "text-ink"}`}
            />
          </form>
          <button
            onClick={() => setSearchOpen(true)}
            aria-label="Buscar"
            className={`md:hidden ${textBase} ${textHover}`}
          >
            <Search size={16} strokeWidth={1.4} />
          </button>

          {/* Wishlist */}
          <Link
            to="/favoritos"
            aria-label={`Favoritos${count > 0 ? ` (${count})` : ""}`}
            className={`relative inline-flex items-center ${textBase} ${textHover}`}
          >
            <Heart size={16} strokeWidth={1.4} />
            {count > 0 && (
              <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-brass px-1 text-[9px] font-medium text-alabaster">
                {count}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* Mega menu suspenso — Coleções (texto-only, minimal) */}
      {megaOpen && (
        <div
          onMouseEnter={openMega}
          onMouseLeave={scheduleCloseMega}
          className={`absolute left-0 top-full w-full border-t ${
            isTransparent ? "border-alabaster/10 bg-ink/95" : "border-brass/20 bg-background"
          } shadow-xl backdrop-blur-md`}
        >
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-10 gap-y-2 px-6 py-10 md:grid-cols-4 md:px-10 md:py-12">
            {COLLECTIONS.map((c) => (
              <Link
                key={c.cat}
                to={`/produtos?cat=${c.cat}`}
                onClick={() => setMegaOpen(false)}
                className={`group flex flex-col gap-1 border-b ${
                  isTransparent ? "border-alabaster/8" : "border-ink/8"
                } py-3 transition-colors`}
              >
                <span
                  className={`font-serif text-lg font-light leading-tight transition-colors ${
                    isTransparent ? "text-alabaster group-hover:text-brass" : "text-ink group-hover:text-brass"
                  }`}
                  style={{ fontFamily: '"Playfair Display", serif' }}
                >
                  {c.label}
                </span>
                <span
                  className={`font-sans text-[11px] leading-relaxed ${
                    isTransparent ? "text-alabaster/50" : "text-ink/50"
                  }`}
                >
                  {c.desc}
                </span>
              </Link>
            ))}
          </div>
          <div
            className={`border-t ${isTransparent ? "border-alabaster/10" : "border-ink/8"}`}
          >
            <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 md:px-10">
              <span
                className={`font-sans text-[10px] uppercase tracking-[0.3em] ${
                  isTransparent ? "text-alabaster/50" : "text-ink/50"
                }`}
              >
                Curadoria autoral · Pronta entrega
              </span>
              <Link
                to="/produtos"
                onClick={() => setMegaOpen(false)}
                className="font-sans text-[10px] uppercase tracking-[0.3em] text-brass hover:text-ink transition-colors"
              >
                Ver tudo →
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Search overlay */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-ink/70 backdrop-blur-sm px-6 pt-32"
          onClick={() => setSearchOpen(false)}
        >
          <form
            onSubmit={submit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl border-b border-alabaster/40"
          >
            <div className="flex items-center gap-4 pb-3">
              <Search size={20} strokeWidth={1.2} className="text-alabaster/60" />
              <input
                autoFocus
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="O que procura? Ex: sofá, mesa de jantar, poltrona…"
                className="w-full bg-transparent font-serif text-2xl md:text-3xl font-light text-alabaster placeholder:text-alabaster/40 outline-none"
                style={{ fontFamily: '"Playfair Display", serif' }}
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Fechar busca"
                className="text-alabaster/60 hover:text-alabaster"
              >
                <X size={20} strokeWidth={1.2} />
              </button>
            </div>
            <p className="mt-4 font-sans text-[10px] uppercase tracking-[0.3em] text-alabaster/50">
              Pressione Enter para buscar · ESC para fechar
            </p>
          </form>
        </div>
      )}
    </header>
  );
};
