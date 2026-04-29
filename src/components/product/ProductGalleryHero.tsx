import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { urlFor, type SanityImage } from "@/lib/sanity";

interface Props {
  images: SanityImage[];
  productName: string;
}

/**
 * Galeria estilo "Atelier Clássico":
 *   - 1 imagem mestre gigante (clicável → próxima)
 *   - Grid de thumbnails quadrados logo abaixo (4 col desktop, 3 col mobile)
 */
export const ProductGalleryHero = ({ images, productName }: Props) => {
  const [active, setActive] = useState(0);

  if (!images?.length) {
    return <div className="aspect-[4/5] w-full bg-secondary" />;
  }

  const main = images[active] || images[0];

  const previous = () => setActive((i) => (i - 1 + images.length) % images.length);
  const next = () => setActive((i) => (i + 1) % images.length);

  return (
    <div className="relative border border-border bg-card p-3 shadow-[0_8px_24px_hsl(var(--ink)/0.08)] md:p-4">
      {/* Imagem mestre */}
      <button
        type="button"
        onClick={next}
        aria-label="Ver próxima imagem"
        className="group relative block w-full overflow-hidden bg-card"
      >
        <img
          src={urlFor(main).width(1600).quality(92).url()}
          alt={main.alt || `${productName} — imagem ${active + 1}`}
          loading="eager"
          fetchPriority="high"
          decoding="async"
          className="block aspect-[4/3] w-full object-contain transition-transform duration-[1200ms] ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:scale-[1.02]"
        />
      </button>

      {images.length > 1 && (
        <>
          <button
            type="button"
            onClick={previous}
            aria-label="Imagem anterior"
            className="absolute left-0 top-1/2 z-10 hidden h-9 w-8 -translate-y-1/2 items-center justify-center bg-ink/70 text-alabaster transition-colors hover:bg-ink md:flex"
          >
            <ChevronLeft size={16} strokeWidth={1.5} />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Próxima imagem"
            className="absolute right-0 top-1/2 z-10 hidden h-9 w-8 -translate-y-1/2 items-center justify-center bg-ink/70 text-alabaster transition-colors hover:bg-ink md:flex"
          >
            <ChevronRight size={16} strokeWidth={1.5} />
          </button>
        </>
      )}

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="mt-4 flex gap-3 overflow-x-auto pb-1 scrollbar-none">
          {images.map((img, i) => {
            const isActive = i === active;
            return (
              <button
                key={img._key || i}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Mostrar imagem ${i + 1}`}
                aria-pressed={isActive}
                className={`relative h-16 w-20 flex-shrink-0 overflow-hidden border bg-secondary transition-all sm:h-20 sm:w-24 ${
                  isActive
                    ? "border-brass"
                    : "border-transparent opacity-80 hover:opacity-100"
                }`}
              >
                <img
                  src={urlFor(img).width(200).height(200).quality(70).url()}
                  alt={img.alt || `${productName} miniatura ${i + 1}`}
                  loading="lazy"
                  decoding="async"
                  className="block h-full w-full object-cover"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};