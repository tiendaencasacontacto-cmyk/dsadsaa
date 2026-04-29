import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, X } from "lucide-react";
import logo from "@/assets/mondez-logo-full.webp";

interface Props {
  variant?: "light" | "dark"; // light = bg claro (texto escuro). dark = bg escuro.
}

/**
 * Header global Mondez — logo + nav minimalista + busca.
 * Reutilizável em todas as páginas (exceto Hero da Home, que tem header próprio absoluto).
 */
export const SiteHeader = ({ variant = "light" }: Props) => {
  const navigate = useNavigate();
  const [searchOpen, setSearchOpen] = useState(false);
  const [q, setQ] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSearchOpen(false);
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

  const isDark = variant === "dark";
  const textBase = isDark ? "text-alabaster/80" : "text-ink/70";
  const textHover = isDark ? "hover:text-brass" : "hover:text-brass";
  const bg = isDark ? "bg-ink/80" : "bg-background/85";
  const border = isDark ? "border-alabaster/10" : "border-ink/8";

  return (
    <header
      className={`sticky top-0 z-40 w-full border-b ${border} ${bg} backdrop-blur-md`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 py-4 md:px-10 md:py-5">
        <Link to="/" aria-label="Mondez Mobiliário — Início" className="flex items-center">
          <img src={logo} alt="Mondez Mobiliário" className="h-10 md:h-12 w-auto" />
        </Link>

        <nav className="hidden items-center gap-10 md:flex">
          <Link
            to="/produtos"
            className={`font-sans text-[10px] uppercase tracking-[0.3em] transition-colors ${textBase} ${textHover}`}
          >
            Catálogo
          </Link>
          <Link
            to="/#colecoes"
            className={`font-sans text-[10px] uppercase tracking-[0.3em] transition-colors ${textBase} ${textHover}`}
          >
            Coleções
          </Link>
          <a
            href="https://wa.me/555499923786"
            target="_blank"
            rel="noopener noreferrer"
            className={`font-sans text-[10px] uppercase tracking-[0.3em] text-brass transition-colors ${isDark ? "hover:text-alabaster" : "hover:text-ink"}`}
          >
            Consultoria
          </a>
        </nav>

        <button
          onClick={() => setSearchOpen(true)}
          aria-label="Buscar produtos"
          className={`flex items-center gap-2 font-sans text-[10px] uppercase tracking-[0.3em] transition-colors ${textBase} ${textHover}`}
        >
          <Search size={16} strokeWidth={1.4} />
          <span className="hidden sm:inline">Buscar</span>
        </button>
      </div>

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
