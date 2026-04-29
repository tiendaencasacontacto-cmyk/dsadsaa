import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { urlFor, type WoodFinish } from "@/lib/sanity";

interface Props {
  finishes?: WoodFinish[];
  productName: string;
  phone?: string;
}

const DEFAULT_FINISHES: WoodFinish[] = [
  { label: "Mel", hex: "#C8915A" },
  { label: "Nogueira", hex: "#5C3A21" },
  { label: "Ébano", hex: "#1A1411" },
];

/**
 * Seletor visual de tons de madeira / acabamento.
 * Ao clicar em "Pedir via WhatsApp", envia mensagem com o acabamento selecionado.
 */
export const WoodFinishSelector = ({ finishes, productName, phone = "555430675192" }: Props) => {
  const list = finishes && finishes.length > 0 ? finishes : DEFAULT_FINISHES;
  const [active, setActive] = useState(0);
  const current = list[active];

  const text = encodeURIComponent(
    `Olá! Tenho interesse no produto ${productName} no acabamento ${current.label}.`
  );
  const href = `https://wa.me/${phone}?text=${text}`;

  return (
    <div className="mt-5">
      <div className="flex items-baseline justify-between">
        <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.22em] text-foreground">Acabamento</p>
        <p className="font-sans text-xs text-muted-foreground">
          Selecionado: <span className="text-foreground">{current.label}</span>
        </p>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3">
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
              title={f.label}
            />
          );
        })}
      </div>

      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 flex w-full items-center justify-center gap-2 bg-[#25D366] px-5 py-3.5 font-sans text-sm font-semibold text-white transition-opacity hover:opacity-90"
      >
        <MessageCircle size={17} strokeWidth={1.6} />
        Pedir {current.label} via WhatsApp
      </a>
    </div>
  );
};
