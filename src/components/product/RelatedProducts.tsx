import { useRef } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { RelatedProductRef } from "@/lib/sanity";
import { ProductCard, relatedToCard } from "@/components/product/ProductCard";

interface Props {
  products: RelatedProductRef[];
}

/**
 * Carrossel horizontal de relacionados — estilo Atelier Clássico.
 * - Scroll-snap nativo (sem libs)
 * - Setas esquerda/direita que rolam ~1 card
 * - Cards 100% clicáveis (Link envolve via ProductCard)
 * - Container respeitando o max-w-[1400px] e px-6 lg:px-12 da página
 */
export const RelatedProducts = ({ products }: Props) => {
  const scrollerRef = useRef<HTMLUListElement>(null);

  if (!products?.length) return null;

  const scrollBy = (dir: 1 | -1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>("li");
    const step = card ? card.offsetWidth + 24 /* gap-6 */ : el.clientWidth * 0.8;
    el.scrollBy({ left: step * dir, behavior: "smooth" });
  };

  return (
    <section className="border-t border-gray-200 bg-background py-24 md:py-32">
      <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
        <div className="mb-12 flex items-end justify-between gap-6 flex-wrap">
          <div>
            <p className="font-sans text-[10px] tracking-[0.4em] text-brass">— TAMBÉM PARA VOCÊ</p>
            <h2
              className="mt-4 font-serif text-3xl md:text-5xl font-light leading-[1.05] text-ink"
              style={{ fontFamily: '"Playfair Display", serif' }}
            >
              Peças <span className="italic text-brass">selecionadas.</span>
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <Link
              to="/produtos"
              className="hidden md:inline-flex font-sans text-[10px] uppercase tracking-[0.3em] text-ink hover:text-brass border-b border-ink/20 hover:border-brass pb-1 transition-colors"
            >
              Ver catálogo completo →
            </Link>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollBy(-1)}
                aria-label="Anterior"
                className="flex h-11 w-11 items-center justify-center border border-ink/20 text-ink transition-colors hover:border-brass hover:text-brass"
              >
                <ChevronLeft size={18} strokeWidth={1.4} />
              </button>
              <button
                type="button"
                onClick={() => scrollBy(1)}
                aria-label="Próximo"
                className="flex h-11 w-11 items-center justify-center border border-ink/20 text-ink transition-colors hover:border-brass hover:text-brass"
              >
                <ChevronRight size={18} strokeWidth={1.4} />
              </button>
            </div>
          </div>
        </div>

        <ul
          ref={scrollerRef}
          className="flex gap-6 overflow-x-auto scrollbar-none snap-x snap-mandatory pb-4 -mx-2 px-2"
        >
          {products.map((p, i) => (
            <li
              key={p._id}
              className="snap-start shrink-0 w-[78%] sm:w-[44%] md:w-[31%] lg:w-[23%]"
            >
              <ProductCard product={relatedToCard(p)} index={i} showCategoryLabel={false} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};
