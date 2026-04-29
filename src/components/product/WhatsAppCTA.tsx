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
      className="group relative flex w-full items-center justify-center gap-4 overflow-hidden bg-ink py-6 text-alabaster transition-colors duration-500 ease-luxury hover:bg-brass"
    >
      {/* subtle pulse ring */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 animate-[pulse_2.4s_cubic-bezier(0.4,0,0.6,1)_infinite] bg-brass/10"
      />
      <MessageCircle size={20} strokeWidth={1.4} className="relative z-10" />
      <span className="relative z-10 font-sans text-xs uppercase tracking-[0.3em]">
        Tenho interesse via WhatsApp
      </span>
    </motion.a>
  );
};
