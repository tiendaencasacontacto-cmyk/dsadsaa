import { Instagram, Facebook, MessageCircle } from "lucide-react";
import { Link } from "react-router-dom";
import logo from "@/assets/mondez-logo-full.webp";

export const Footer = () => {
  return (
    <footer className="bg-ink text-alabaster/50 py-16 px-6 md:px-24">
      <div className="flex flex-col md:flex-row justify-between items-center gap-10">
        <img
          src={logo}
          alt="Mondez Mobiliário"
          className="h-14 md:h-16 w-auto"
        />
        <div className="flex items-center gap-8">
          <a
            href="https://www.facebook.com/mondezmobiliario/"
            target="_blank" rel="noopener noreferrer"
            className="hover:text-brass transition-colors duration-500 ease-luxury"
            aria-label="Facebook Mondez Mobiliário"
          >
            <Facebook size={18} strokeWidth={1.2} />
          </a>
          <a
            href="https://instagram.com/mondezmobiliario"
            target="_blank" rel="noopener noreferrer"
            className="hover:text-brass transition-colors duration-500 ease-luxury"
            aria-label="Instagram @mondezmobiliario"
          >
            <Instagram size={18} strokeWidth={1.2} />
          </a>
          <a
            href="https://api.whatsapp.com/send/?phone=555499923786&text=Ol%C3%A1%2C+gostaria+de+falar+com+a+Mondez+Mobili%C3%A1rio.&type=phone_number&app_absent=0"
            target="_blank" rel="noopener noreferrer"
            className="hover:text-brass transition-colors duration-500 ease-luxury"
            aria-label="WhatsApp"
          >
            <MessageCircle size={18} strokeWidth={1.2} />
          </a>
        </div>
      </div>
      <div className="mt-12 pt-8 border-t border-alabaster/10 text-[10px] tracking-[0.3em] font-sans uppercase flex flex-col md:flex-row items-center justify-between gap-4">
        <span>© 2026 Mondez Mobiliário. Todos os direitos reservados.</span>
        <Link to="/admin" className="hover:text-brass transition-colors duration-500">Admin</Link>
      </div>
    </footer>
  );
};
