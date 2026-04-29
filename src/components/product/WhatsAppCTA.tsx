import { MessageCircle } from "lucide-react";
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
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="w-full bg-[#1A1A1A] text-white py-4 rounded-sm flex items-center justify-center gap-2 hover:bg-black transition-colors mt-8"
    >
      <MessageCircle size={18} strokeWidth={1.5} />
      <span className="font-sans text-sm tracking-wide">
        Tenho interesse via WhatsApp
      </span>
    </a>
  );
};
