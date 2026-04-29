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
      className="mt-4 flex w-full items-center justify-center gap-2 rounded-sm bg-atelier-nav px-5 py-3.5 text-atelier-nav-foreground transition-colors hover:bg-ink"
    >
      <MessageCircle size={18} strokeWidth={1.5} />
      <span className="font-sans text-sm font-semibold tracking-wide">
        Tenho interesse via WhatsApp
      </span>
    </a>
  );
};
