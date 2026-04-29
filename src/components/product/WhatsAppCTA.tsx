import { motion } from "framer-motion";
import { MessageCircle } from "lucide-react";

interface Props {
  productName: string;
  phone?: string;
}

export const WhatsAppCTA = ({ productName, phone = "555430675192" }: Props) => {
  const text = encodeURIComponent(
    `Olá, tenho interesse no produto ${productName} que vi no site.`
  );
  const href = `https://wa.me/${phone}?text=${text}`;

  return (
    <motion.a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      data-cursor="hover"
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.3, ease: [0.76, 0, 0.24, 1] }}
      className="group relative flex w-full items-center justify-center gap-4 overflow-hidden rounded-md bg-ink py-5 text-alabaster shadow-[0_8px_24px_-12px_rgba(0,0,0,0.4)] transition-all duration-500 ease-luxury hover:bg-brass hover:shadow-[0_12px_32px_-12px_rgba(163,138,88,0.6)]"
    >
      {/* subtle pulse ring */}
      <MessageCircle size={18} strokeWidth={1.4} className="relative z-10" />
      <span className="relative z-10 font-sans text-[11px] uppercase tracking-[0.3em]">
        Tenho interesse via WhatsApp
      </span>
    </motion.a>
  );
};
