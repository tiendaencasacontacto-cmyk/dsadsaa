import { useState, type ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Minus } from "lucide-react";

interface Section {
  id: string;
  title: string;
  content: ReactNode;
}

interface Props {
  sections: Section[];
  defaultOpen?: string;
}

/**
 * Accordion luxuoso. Renderiza apenas as seções recebidas — o componente
 * pai deve filtrar campos vazios antes de passar.
 */
export const ProductAccordion = ({ sections, defaultOpen }: Props) => {
  const [openId, setOpenId] = useState<string | null>(defaultOpen ?? sections[0]?.id ?? null);

  if (sections.length === 0) return null;

  return (
    <div className="border-t border-ink/10">
      {sections.map((s) => {
        const isOpen = openId === s.id;
        return (
          <div key={s.id} className="border-b border-ink/10">
            <button
              onClick={() => setOpenId(isOpen ? null : s.id)}
              data-cursor="hover"
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between py-6 text-left transition-colors hover:text-brass"
            >
              <span className="font-sans text-[11px] uppercase tracking-[0.3em]">{s.title}</span>
              <motion.span animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.4, ease: [0.76, 0, 0.24, 1] }}>
                {isOpen ? <Minus size={16} strokeWidth={1.2} /> : <Plus size={16} strokeWidth={1.2} />}
              </motion.span>
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  key="content"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.45, ease: [0.76, 0, 0.24, 1] }}
                  className="overflow-hidden"
                >
                  <div className="pb-8 font-sans text-sm font-light leading-relaxed text-ink/80">
                    {s.content}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
};
