import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { urlFor, type CatalogProduct, type RelatedProductRef } from "@/lib/sanity";
import { formatBRL } from "@/lib/format";
import { WishlistHeart } from "@/components/product/WishlistHeart";

/**
 * Card de produto unificado — usado em /produtos (catálogo) e em "Relacionados".
 * Aceita tanto CatalogProduct (com secondaryImage) quanto RelatedProductRef.
 */
export interface ProductCardItem {
  _id: string;
  name: string;
  slug: { current: string };
  category?: string;
  price?: number;
  promotionalPrice?: number;
  mainImage?: CatalogProduct["mainImage"];
  secondaryImage?: CatalogProduct["secondaryImage"];
}

interface Props {
  product: ProductCardItem;
  index?: number;
  showCategoryLabel?: boolean;
  categoryLabel?: string;
  /** Versão compacta para carrosséis (título menor, sem espaço extra) */
  compact?: boolean;
}

const ease = [0.76, 0, 0.24, 1] as const;

export const ProductCard = ({
  product,
  index = 0,
  showCategoryLabel = true,
  categoryLabel,
  compact = false,
}: Props) => {
  const price = product.promotionalPrice ?? product.price;
  const installment = price ? price / 10 : 0;
  const hasMain = !!product.mainImage?.asset;
  const hasSecondary = !!product.secondaryImage?.asset;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.6, ease, delay: Math.min(index * 0.04, 0.4) }}
      className="h-full"
    >
      <Link to={`/produto/${product.slug.current}`} className="group block h-full">
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-neutral-100">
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
            <div className="absolute inset-0 flex items-end bg-gradient-to-br from-[#E8DFCB] to-[#A38A58] p-5">
              <span className="font-sans text-[10px] uppercase tracking-[0.3em] text-alabaster/80">
                {product.name}
              </span>
            </div>
          )}

          <div className="absolute right-3 top-3 z-10">
            <WishlistHeart productId={product._id} productName={product.name} />
          </div>
        </div>

        <div className={compact ? "mt-3" : "mt-5"}>
          {showCategoryLabel && (categoryLabel || product.category) && (
            <p className="font-sans text-[10px] uppercase tracking-[0.3em] text-brass">
              {categoryLabel || product.category}
            </p>
          )}
          <h3
            className={`mt-1.5 font-serif font-light text-ink leading-tight transition-colors group-hover:text-brass ${
              compact ? "text-sm md:text-base" : "text-xl"
            }`}
            style={{ fontFamily: '"Playfair Display", serif' }}
          >
            {product.name}
          </h3>
          {price != null && (
            <div className={compact ? "mt-2" : "mt-3"}>
              <p className={`font-sans text-ink ${compact ? "text-sm" : "text-base"}`}>
                <span className="font-medium">{formatBRL(price)}</span>
                {!compact && <span className="text-ink/40 font-light"> à vista</span>}
              </p>
              {!compact && (
                <p className="mt-1 font-sans text-[11px] text-ink/45">
                  ou 10x de {formatBRL(installment)} sem juros
                </p>
              )}
              {compact && (
                <p className="mt-0.5 font-sans text-[10px] text-ink/45">
                  10x de {formatBRL(installment)}
                </p>
              )}
            </div>
          )}
        </div>
      </Link>
    </motion.div>
  );
};

/** Adapter para o tipo legado de relacionados. */
export const relatedToCard = (p: RelatedProductRef): ProductCardItem => ({
  _id: p._id,
  name: p.name,
  slug: p.slug,
  price: p.price,
  promotionalPrice: p.promotionalPrice,
  mainImage: p.mainImage as ProductCardItem["mainImage"],
});