import { Link } from "react-router-dom";
import type { RelatedProductRef } from "@/lib/sanity";
import { ProductCard, relatedToCard } from "@/components/product/ProductCard";

interface Props {
  products: RelatedProductRef[];
}

/**
 * Relacionados — usa o MESMO ProductCard do catálogo.
 * Desktop: grid 4 colunas. Mobile: slider horizontal com snap.
 */
export const RelatedProducts = ({ products }: Props) => {
  if (!products?.length) return null;

  return (
    <section className="border-t border-ink/8 bg-background py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-6 md:px-10">
        <div className="mb-14 flex items-end justify-between gap-6 flex-wrap">
          <div>
            <p className="font-sans text-[10px] tracking-[0.4em] text-brass">— TAMBÉM PARA VOCÊ</p>
            <h2
              className="mt-4 font-serif text-3xl md:text-5xl font-light leading-[1.05] text-ink"
              style={{ fontFamily: '"Playfair Display", serif' }}
            >
              Peças <span className="italic text-brass">selecionadas.</span>
            </h2>
          </div>
          <Link
            to="/produtos"
            className="hidden md:inline-flex font-sans text-[10px] uppercase tracking-[0.3em] text-ink hover:text-brass border-b border-ink/20 hover:border-brass pb-1 transition-colors"
          >
            Ver catálogo completo →
          </Link>
        </div>

        {/* Desktop: grid 4 col */}
        <div className="hidden md:grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
          {products.slice(0, 4).map((p, i) => (
            <ProductCard key={p._id} product={relatedToCard(p)} index={i} showCategoryLabel={false} />
          ))}
        </div>

        {/* Mobile: snap horizontal */}
        <div className="md:hidden -mx-6 overflow-x-auto scrollbar-none snap-x snap-mandatory">
          <ul className="flex gap-4 px-6 pb-2">
            {products.map((p, i) => (
              <li
                key={p._id}
                className="snap-start shrink-0 w-[72%]"
              >
                <ProductCard product={relatedToCard(p)} index={i} showCategoryLabel={false} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};
