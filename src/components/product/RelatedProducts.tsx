import type { RelatedProductRef } from "@/lib/sanity";
import { ProductCard, relatedToCard } from "@/components/product/ProductCard";

interface Props {
  products: RelatedProductRef[];
}

/**
 * Carrossel horizontal de relacionados — Atelier Clássico.
 * Scroll-snap nativo, cards com largura mínima fixa, scrollbar oculta.
 */
export const RelatedProducts = ({ products }: Props) => {
  if (!products?.length) return null;

  return (
    <div className="max-w-[1400px] mx-auto px-6 py-24 border-t border-neutral-100">
      <h2
        className="font-serif text-3xl text-neutral-900 mb-10"
        style={{ fontFamily: '"Playfair Display", serif' }}
      >
        Poderá gostar também
      </h2>

      <div
        className="flex overflow-x-auto snap-x snap-mandatory gap-6 pb-8 [&::-webkit-scrollbar]:hidden"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {products.map((p, i) => (
          <div
            key={p._id}
            className="min-w-[280px] md:min-w-[320px] snap-start flex-shrink-0 group cursor-pointer"
          >
            <ProductCard product={relatedToCard(p)} index={i} showCategoryLabel={false} />
          </div>
        ))}
      </div>
    </div>
  );
};
