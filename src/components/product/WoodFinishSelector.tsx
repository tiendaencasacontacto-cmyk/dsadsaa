import { useState } from "react";
import { urlFor, type WoodFinish } from "@/lib/sanity";

interface Props {
  finishes?: WoodFinish[];
}

const DEFAULT_FINISHES: WoodFinish[] = [
  { label: "Mel", hex: "#C8915A" },
  { label: "Nogueira", hex: "#5C3A21" },
  { label: "Ébano", hex: "#1A1411" },
];

/**
 * Seletor visual de tons de madeira / acabamento.
 * Visual-only: altera label e estado de seleção (não impacta preço/disponibilidade).
 */
export const WoodFinishSelector = ({ finishes }: Props) => {
  const list = finishes && finishes.length > 0 ? finishes : DEFAULT_FINISHES;
  const [active, setActive] = useState(0);
  const current = list[active];

  return (
    <div className="mt-8">
      <div className="flex items-baseline justify-between">
        <p className="font-sans text-[10px] uppercase tracking-[0.3em] text-ink/40">Acabamento</p>
        <p className="font-sans text-xs text-ink">{current.label}</p>
      </div>
      <div className="mt-4 flex items-center gap-3">
        {list.map((f, i) => {
          const bg = f.swatch?.asset
            ? `url(${urlFor(f.swatch).width(100).height(100).url()})`
            : undefined;
          return (
            <button
              key={f._key || `${f.label}-${i}`}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Selecionar acabamento ${f.label}`}
              aria-pressed={active === i}
              className={`relative h-10 w-10 rounded-full border transition-all ${
                active === i ? "border-brass ring-2 ring-brass/30 scale-110" : "border-ink/20 hover:border-ink/40"
              }`}
              style={{
                backgroundColor: f.hex || "#8B5A2B",
                backgroundImage: bg,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
            />
          );
        })}
      </div>
    </div>
  );
};