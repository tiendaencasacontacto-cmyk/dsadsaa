import { useState } from "react";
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

  return (
    <div className="flex flex-col gap-4">
      {/* Imagem mestre */}
      <button
        type="button"
        onClick={() => setActive((i) => (i + 1) % images.length)}
        aria-label="Ver próxima imagem"
        className="group relative block w-full overflow-hidden bg-secondary rounded-sm"
      >
        <img
          src={urlFor(main).width(1600).quality(92).url()}
          alt={main.alt || `${productName} — imagem ${active + 1}`}
          loading="eager"
          fetchPriority="high"
          decoding="async"
          className="block aspect-[4/5] w-full object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:scale-[1.02]"
        />
        {images.length > 1 && (
          <span className="pointer-events-none absolute bottom-4 right-4 bg-ink/70 px-3 py-1 font-sans text-[10px] uppercase tracking-[0.3em] text-alabaster">
            {String(active + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}
          </span>
        )}
      </button>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="grid grid-cols-4 gap-2 sm:gap-3 md:grid-cols-5">
          {images.map((img, i) => {
            const isActive = i === active;
            return (
              <button
                key={img._key || i}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Mostrar imagem ${i + 1}`}
                aria-pressed={isActive}
                className={`relative aspect-square overflow-hidden bg-secondary transition-all ${
                  isActive
                    ? "ring-2 ring-brass ring-offset-2 ring-offset-background"
                    : "opacity-70 hover:opacity-100"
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