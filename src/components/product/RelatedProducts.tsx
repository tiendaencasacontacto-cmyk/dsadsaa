import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { urlFor, type RelatedProductRef } from "@/lib/sanity";
import { formatBRL } from "@/lib/format";

interface Props {
  products: RelatedProductRef[];
}

const ease = [0.76, 0, 0.24, 1] as const;

export const RelatedProducts = ({ products }: Props) => {
  if (!products?.length) return null;

  return (
    <section className="bg-background py-24 px-6 md:px-24">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12">
          <p className="font-sans text-[10px] tracking-[0.4em] text-brass mb-6">— TAMBÉM PARA VOCÊ</p>
          <h2
            className="font-serif text-3xl md:text-5xl font-light leading-[1.1] text-ink"
            style={{ fontFamily: '"Playfair Display", serif' }}
          >
            Peças <span className="italic text-brass">selecionadas.</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((p, i) => {
            const img = p.mainImage;
            const price = p.promotionalPrice ?? p.price;
            return (
              <motion.div
                key={p._id}
                initial={{ y: 40, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6, ease, delay: i * 0.08 }}
              >
                <Link
                  to={`/produto/${p.slug.current}`}
                  data-cursor="hover"
                  className="group block"
                >
                  <div className="relative aspect-[4/5] w-full overflow-hidden bg-secondary">
                    {img ? (
                      <img
                        src={urlFor(img).width(800).height(1000).quality(80).url()}
                        alt={img.alt || p.name}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-[1400ms] ease-luxury group-hover:scale-[1.05]"
                      />
                    ) : null}
                  </div>
                  <div className="mt-5">
                    <h3 className="font-serif text-lg font-light text-ink transition-colors group-hover:text-brass">
                      {p.name}
                    </h3>
                    {price ? (
                      <p className="mt-2 font-sans text-xs tracking-[0.2em] text-ink/60">
                        {formatBRL(price)}
                      </p>
                    ) : null}
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
