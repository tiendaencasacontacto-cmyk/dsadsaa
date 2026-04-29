import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Instagram,
  Facebook,
  MessageCircle,
  ArrowRight,
  ShieldCheck,
  Lock,
  BadgeCheck,
  Truck,
  CreditCard,
  RotateCcw,
  Headphones,
} from "lucide-react";
import logo from "@/assets/mondez-logo-full.webp";

const COLUMNS = [
  {
    title: "Institucional",
    links: [
      { label: "Sobre a Mondez", href: "/" },
      { label: "Manifesto", href: "/" },
      { label: "Showroom", href: "/" },
      { label: "Imprensa", href: "/" },
    ],
  },
  {
    title: "Atendimento",
    links: [
      { label: "WhatsApp", href: "https://wa.me/555499923786" },
      { label: "Email", href: "mailto:contato@mondez.com.br" },
      { label: "Consultoria", href: "https://wa.me/555499923786" },
      { label: "Caxias do Sul, RS", href: "/" },
    ],
  },
  {
    title: "Ajuda",
    links: [
      { label: "Frete & Prazos", href: "/" },
      { label: "Garantia 365 dias", href: "/" },
      { label: "Trocas & Devoluções", href: "/" },
      { label: "Pagamentos", href: "/" },
    ],
  },
  {
    title: "Redes Sociais",
    links: [
      { label: "Instagram", href: "https://instagram.com/mondezmobiliario" },
      { label: "Facebook", href: "https://www.facebook.com/mondezmobiliario/" },
      { label: "Pinterest", href: "/" },
      { label: "Favoritos", href: "/favoritos" },
    ],
  },
];

const SERVICE_STRIP = [
  { icon: Truck, title: "Frete dedicado", desc: "Sul, SP e RJ" },
  { icon: CreditCard, title: "12x sem juros", desc: "ou 10% off no Pix" },
  { icon: RotateCcw, title: "7 dias para troca", desc: "Devolução grátis" },
  { icon: Headphones, title: "Atendimento humano", desc: "Consultoria dedicada" },
];

/**
 * Rodapé Mondez — Atelier Clássico.
 * Estrutura: faixa de serviços · newsletter · 4 colunas · trust · marca · copy.
 */
export const SiteFooter = () => {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSent(true);
    setTimeout(() => setSent(false), 3500);
    setEmail("");
  };

  return (
    <footer className="bg-ink text-alabaster/70">
      {/* SERVICE STRIP — bege ivory acima do escuro */}
      <div className="bg-atelier-ivory text-foreground">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-6 py-10 md:grid-cols-4 md:px-10">
          {SERVICE_STRIP.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-start gap-3">
              <Icon size={22} strokeWidth={1.4} className="mt-0.5 flex-shrink-0 text-brass" />
              <div className="min-w-0">
                <p className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-foreground">{title}</p>
                <p className="mt-1 text-[11px] text-muted-foreground">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* NEWSLETTER */}
      <div className="border-b border-alabaster/10">
        <div className="mx-auto max-w-3xl px-6 py-20 md:py-24 text-center">
          <p className="font-sans text-[10px] uppercase tracking-[0.4em] text-brass">— Carta Mondez</p>
          <h2
            className="mt-5 font-serif text-3xl md:text-5xl font-light leading-[1.1] text-alabaster"
            style={{ fontFamily: '"Playfair Display", serif' }}
          >
            Receba a curadoria <span className="italic text-brass">antes de todos.</span>
          </h2>
          <p className="mt-5 font-sans text-sm md:text-base font-light leading-relaxed text-alabaster/60">
            Lançamentos, peças únicas em pré-venda e bastidores do nosso atelier.
            Sem ruído. Apenas o essencial.
          </p>

          <form
            onSubmit={submit}
            className="mx-auto mt-10 flex max-w-xl flex-col items-stretch gap-0 sm:flex-row"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu@email.com"
              className="flex-1 border-b border-alabaster/30 bg-transparent px-1 py-3 font-sans text-sm text-alabaster placeholder:text-alabaster/30 outline-none focus:border-brass transition-colors"
            />
            <button
              type="submit"
              className="group flex items-center justify-center gap-3 border-b border-alabaster/30 px-6 py-3 font-sans text-[10px] uppercase tracking-[0.3em] text-alabaster hover:text-brass hover:border-brass transition-colors"
            >
              {sent ? "Recebido ✓" : "Inscrever-se"}
              <ArrowRight size={14} strokeWidth={1.4} className="transition-transform group-hover:translate-x-1" />
            </button>
          </form>
        </div>
      </div>

      {/* COLUNAS */}
      <div className="border-b border-alabaster/10">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-y-12 gap-x-10 px-6 py-16 md:grid-cols-4 md:px-10">
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <p className="font-sans text-[10px] uppercase tracking-[0.4em] text-brass">{col.title}</p>
              <ul className="mt-6 space-y-3">
                {col.links.map((l) => (
                  <li key={l.label}>
                    {l.href.startsWith("http") || l.href.startsWith("mailto:") ? (
                      <a
                        href={l.href}
                        target={l.href.startsWith("http") ? "_blank" : undefined}
                        rel="noopener noreferrer"
                        className="font-sans text-sm font-light text-alabaster/70 hover:text-brass transition-colors"
                      >
                        {l.label}
                      </a>
                    ) : (
                      <Link
                        to={l.href}
                        className="font-sans text-sm font-light text-alabaster/70 hover:text-brass transition-colors"
                      >
                        {l.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* TRUST STRIP */}
      <div className="border-b border-alabaster/10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-8 gap-y-4 px-6 py-8 md:px-10">
          <span className="inline-flex items-center gap-2 font-sans text-[10px] uppercase tracking-[0.3em] text-alabaster/60">
            <Lock size={14} strokeWidth={1.4} className="text-brass" /> SSL Seguro
          </span>
          <span className="inline-flex items-center gap-2 font-sans text-[10px] uppercase tracking-[0.3em] text-alabaster/60">
            <ShieldCheck size={14} strokeWidth={1.4} className="text-brass" /> Site Verificado
          </span>
          <span className="inline-flex items-center gap-2 font-sans text-[10px] uppercase tracking-[0.3em] text-alabaster/60">
            <BadgeCheck size={14} strokeWidth={1.4} className="text-brass" /> Garantia 365 dias
          </span>
          <span className="font-sans text-[10px] uppercase tracking-[0.3em] text-alabaster/60">
            VISA · MASTER · ELO · AMEX · PIX 10% OFF
          </span>
        </div>
      </div>

      {/* BRANDING BASE */}
      <div className="bg-ink">
        <div className="mx-auto max-w-7xl px-6 py-16 md:px-10 md:py-20">
          <h3
            className="font-serif text-5xl md:text-7xl lg:text-[8rem] font-light leading-[0.95] text-alabaster/15 select-none"
            style={{ fontFamily: '"Playfair Display", serif' }}
          >
            Mondez <span className="italic text-brass/40">Mobiliário.</span>
          </h3>
          <p className="mt-8 max-w-2xl font-sans text-sm font-light leading-relaxed text-alabaster/60">
            Cada peça é uma decisão de longo prazo. Curadoria autoral, marcenaria
            obsessiva e logística dedicada — uma experiência de compra que respeita
            o tempo e o lar de quem escolhe morar bem.
          </p>
        </div>
      </div>

      {/* COPY + LOGO */}
      <div className="border-t border-alabaster/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-6 py-8 md:flex-row md:px-10">
          <img src={logo} alt="Mondez Mobiliário" className="h-10 w-auto opacity-80" />
          <div className="flex items-center gap-5">
            <a href="https://instagram.com/mondezmobiliario" target="_blank" rel="noopener noreferrer" className="text-alabaster/60 hover:text-brass transition-colors" aria-label="Instagram">
              <Instagram size={18} strokeWidth={1.2} />
            </a>
            <a href="https://www.facebook.com/mondezmobiliario/" target="_blank" rel="noopener noreferrer" className="text-alabaster/60 hover:text-brass transition-colors" aria-label="Facebook">
              <Facebook size={18} strokeWidth={1.2} />
            </a>
            <a href="https://wa.me/555499923786" target="_blank" rel="noopener noreferrer" className="text-alabaster/60 hover:text-brass transition-colors" aria-label="WhatsApp">
              <MessageCircle size={18} strokeWidth={1.2} />
            </a>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4 font-sans text-[10px] uppercase tracking-[0.3em] text-alabaster/50 md:gap-6">
            <span>© 2026 Mondez · Caxias do Sul, RS</span>
            <Link to="/admin" className="hover:text-brass transition-colors">Admin</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
