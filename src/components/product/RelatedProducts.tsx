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
    <section className="bg-background py-12 md:py-16">
      <div className="mx-auto max-w-[1180px] px-4 sm:px-6 lg:px-8">
        <p className="mb-2 font-sans text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
          Você também pode se interessar
        </p>
      <h2
          className="mb-7 font-serif text-2xl font-normal text-foreground md:text-3xl"
        style={{ fontFamily: '"Playfair Display", serif' }}
      >
          Produtos relacionados
      </h2>

      <div
          className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-6 scrollbar-none md:gap-5"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {products.map((p, i) => (
          <div
            key={p._id}
              className="min-w-[190px] flex-shrink-0 snap-start bg-card p-2 shadow-[0_2px_10px_hsl(var(--ink)/0.05)] sm:min-w-[220px] md:min-w-[235px]"
          >
            <ProductCard product={relatedToCard(p)} index={i} showCategoryLabel={false} />
          </div>
        ))}
      </div>
      </div>
    </section>
  );
};
