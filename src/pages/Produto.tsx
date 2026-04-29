import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Star,
  FileDown,
  Layers,
  Boxes,
  TreePine,
  ShieldCheck,
} from "lucide-react";

import { sanityClient, PRODUCT_BY_SLUG_QUERY, type Product } from "@/lib/sanity";
import { useViewContent } from "@/lib/pixel";
import { formatBRL } from "@/lib/format";

import { ProductSeo } from "@/components/product/ProductSeo";
import { ProductGalleryHero } from "@/components/product/ProductGalleryHero";
import { WhatsAppCTA } from "@/components/product/WhatsAppCTA";
import { ProductVideo } from "@/components/product/ProductVideo";
import { RelatedProducts } from "@/components/product/RelatedProducts";
import { PortableText } from "@/components/product/PortableText";
import { FinancialShowcase } from "@/components/product/FinancialShowcase";
import { WoodFinishSelector } from "@/components/product/WoodFinishSelector";
import { CepCalculator } from "@/components/product/CepCalculator";
import { WishlistHeart } from "@/components/product/WishlistHeart";
import { SiteHeader } from "@/components/mondez/SiteHeader";
import { SiteFooter } from "@/components/mondez/SiteFooter";

const ease = [0.76, 0, 0.24, 1] as const;
const fadeUp = {
  hidden: { y: 24, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { duration: 0.6, ease } },
};

/** Linha do dossiê (✦ Title) — pequeno cabeçalho de seção. */
const DossieEyebrow = ({ children }: { children: React.ReactNode }) => (
  <p className="font-sans text-[10px] tracking-[0.4em] text-brass">✦ {children}</p>
);

/** Benefícios — quatro pilares Mondez (visual em linha). */
const BENEFITS = [
  { icon: Layers, title: "Gaveta", subtitle: "Organização integrada" },
  { icon: Boxes, title: "Multifuncional", subtitle: "Mesa + organização" },
  { icon: TreePine, title: "Eucalipto", subtitle: "Maciço — qualidade real" },
  { icon: ShieldCheck, title: "Garantia", subtitle: "365 dias + devolução" },
];

/** Etapas de fabricação (linha do tempo numerada). */
const FAB_STEPS = [
  { n: 1, title: "Eucalipto", text: "Selecionado de florestas plantadas, secagem controlada." },
  { n: 2, title: "Marcenaria", text: "Corte e encaixes precisos, montagem por mestres marceneiros." },
  { n: 3, title: "Acabamento", text: "Verniz protetor, lixamento manual, toque sedoso." },
  { n: 4, title: "Controle", text: "Verificado peça por peça antes da embalagem dedicada." },
];

/** Materiais (grid 2x2). */
const MATERIAL_BLOCKS = [
  {
    title: "Eucalipto Maciço",
    text: "Madeira de reflorestamento certificado FSC, densa e resistente. Veios naturais únicos a cada peça.",
  },
  {
    title: "Design Multifuncional",
    text: "Gaveta integrada com sistema de corrediça silenciosa, ampliando o uso sem comprometer o desenho.",
  },
  {
    title: "Acabamento Mondez",
    text: "Verniz fosco PU resistente a manchas e umidade, lixamento manual em quatro etapas.",
  },
  {
    title: "Ferragens Premium",
    text: "Componentes metálicos importados, com tratamento anticorrosão e garantia estendida.",
  },
];

const ProductPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "not-found" | "error">("loading");

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    setStatus("loading");
    sanityClient
      .fetch<Product | null>(PRODUCT_BY_SLUG_QUERY, { slug })
      .then((data) => {
        if (cancelled) return;
        if (!data) setStatus("not-found");
        else {
          setProduct(data);
          setStatus("ready");
        }
      })
      .catch((err) => {
        console.error("[Sanity] fetch product failed", err);
        if (!cancelled) setStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  useViewContent({
    name: product?.name ?? "",
    price: product?.promotionalPrice ?? product?.price,
    contentId: product?._id,
  });

  if (status === "loading") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background">
        <p className="font-sans text-[10px] tracking-[0.4em] text-ink/50">CARREGANDO…</p>
      </main>
    );
  }

  if (status === "not-found") {
    return (
      <>
        <SiteHeader />
        <main className="flex min-h-[70vh] flex-col items-center justify-center bg-background gap-6 px-6 text-center">
          <p className="font-sans text-[10px] tracking-[0.4em] text-brass">— 404</p>
          <h1
            className="font-serif text-3xl md:text-5xl text-ink font-light"
            style={{ fontFamily: '"Playfair Display", serif' }}
          >
            Produto não encontrado.
          </h1>
          <Link to="/produtos" className="font-sans text-[10px] uppercase tracking-[0.3em] text-ink hover:text-brass">
            ← Ver catálogo
          </Link>
        </main>
        <SiteFooter />
      </>
    );
  }

  if (status === "error" || !product) {
    return (
      <>
        <SiteHeader />
        <main className="flex min-h-[70vh] items-center justify-center bg-background px-6 text-center">
          <p className="font-sans text-sm text-ink/70">
            Não foi possível carregar este produto. Tente novamente em instantes.
          </p>
        </main>
      </>
    );
  }

  const price = product.promotionalPrice ?? product.price ?? 0;
  const installmentCount = product.installmentCount ?? 10;
  const pixDiscount = product.pixDiscount ?? 10;
  const canonicalUrl = typeof window !== "undefined" ? `${window.location.origin}/produto/${product.slug.current}` : undefined;

  // Linhas da tabela técnica
  const techRows: { label: string; value: string }[] = [
    { label: "Código", value: product.sku || "—" },
    { label: "Peso (kg)", value: product.weight != null ? String(product.weight) : "—" },
    { label: "Avaliação", value: "5,0 ★" },
    { label: "Garantia (dias)", value: "365" },
    { label: "Montado", value: product.isAssembled ? "Sim" : "Não — acompanha manual" },
    { label: "Qtd. de embalagens", value: product.packageCount != null ? String(product.packageCount) : "—" },
    { label: "Material", value: product.materials?.split("\n")[0] || "Eucalipto Maciço" },
    { label: "Dimensões (A x L x P)", value: product.dimensions || "—" },
  ];

  return (
    <>
      <ProductSeo product={product} canonicalUrl={canonicalUrl} />
      <SiteHeader />

      <main className="bg-background text-ink">
        {/* Container universal Atelier */}
        <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
          {/* Breadcrumb */}
          <nav aria-label="breadcrumb" className="pt-6 pb-2">
            <ol className="flex items-center gap-2 font-sans text-[10px] uppercase tracking-[0.3em] text-ink/50">
              <li>
                <Link to="/" className="hover:text-brass transition-colors">Início</Link>
              </li>
              <li className="text-ink/20">/</li>
              <li>
                <Link to="/produtos" className="hover:text-brass transition-colors">Catálogo</Link>
              </li>
              {product.category && (
                <>
                  <li className="text-ink/20">/</li>
                  <li className="text-brass">{product.category}</li>
                </>
              )}
            </ol>
          </nav>

          {/* ===================================================== */}
          {/* HERO — split 60% / 40%                                 */}
          {/* ===================================================== */}
          <section className="grid grid-cols-1 gap-12 pt-10 lg:grid-cols-[60%_40%] lg:gap-16">
            {/* Galeria */}
            <motion.div initial="hidden" animate="show" variants={fadeUp}>
              <ProductGalleryHero images={product.gallery || []} productName={product.name} />
            </motion.div>

            {/* Buy Box sticky */}
            <motion.aside
              initial="hidden"
              animate="show"
              variants={fadeUp}
              transition={{ duration: 0.6, ease, delay: 0.15 }}
              className="lg:sticky lg:top-32 lg:self-start"
            >
              {product.category && (
                <p className="mb-5 font-sans text-[10px] uppercase tracking-[0.4em] text-brass">
                  — {product.category}
                </p>
              )}

              <div className="flex items-start justify-between gap-4">
                <h1
                  className="font-serif text-3xl md:text-4xl lg:text-5xl font-light leading-[1.05] text-ink"
                  style={{ fontFamily: '"Playfair Display", serif' }}
                >
                  {product.name}
                </h1>
                <WishlistHeart productId={product._id} productName={product.name} />
              </div>

              {/* SKU / avaliação / disponibilidade */}
              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
                {product.sku && (
                  <p className="font-sans text-[11px] uppercase tracking-[0.3em] text-ink/40">
                    SKU · {product.sku}
                  </p>
                )}
                <div className="flex items-center gap-1" aria-label="Avaliação 5 estrelas">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={12} strokeWidth={1.2} className="fill-brass text-brass" />
                  ))}
                  <span className="ml-2 font-sans text-[10px] uppercase tracking-[0.3em] text-ink/50">
                    Curadoria Mondez
                  </span>
                </div>
                <span className="inline-flex items-center gap-2 font-sans text-[10px] uppercase tracking-[0.3em] text-emerald-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                  Pronta entrega
                </span>
              </div>

              {price > 0 && (
                <FinancialShowcase
                  price={price}
                  originalPrice={product.promotionalPrice != null ? product.price : undefined}
                  installmentCount={installmentCount}
                  pixDiscount={pixDiscount}
                />
              )}

              {/* Catálogo de Acabamentos */}
              <div className="mt-8">
                <p className="font-sans text-[10px] uppercase tracking-[0.4em] text-ink/40">
                  Catálogo de Acabamentos
                </p>
                <WoodFinishSelector finishes={product.woodFinishes} />
              </div>

              {/* CTA principal */}
              <div className="mt-10">
                <WhatsAppCTA productName={product.name} />
                <p className="mt-4 text-center font-sans text-[10px] tracking-[0.3em] text-ink/50">
                  RESPOSTA EM ATÉ 1H ÚTIL
                </p>

                {/* PDF — link sutil com ícone */}
                <a
                  href="#ficha-tecnica"
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById("ficha-tecnica")?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="mt-5 flex items-center justify-center gap-2 font-sans text-[11px] uppercase tracking-[0.3em] text-ink/60 hover:text-brass transition-colors"
                >
                  <FileDown size={14} strokeWidth={1.3} />
                  Baixar ficha técnica (PDF)
                </a>
              </div>

              {/* CEP inline */}
              <div className="mt-12 border-t border-gray-200 pt-8">
                <CepCalculator
                  productName={product.name}
                  productSku={product.sku}
                  variant="inline"
                />
              </div>
            </motion.aside>
          </section>

          {/* ===================================================== */}
          {/* BARRA DE BENEFÍCIOS — full width line                  */}
          {/* ===================================================== */}
          <section className="mt-20 grid grid-cols-2 gap-8 border-y border-gray-200 py-10 md:grid-cols-4">
            {BENEFITS.map((b) => {
              const Icon = b.icon;
              return (
                <div key={b.title} className="flex items-center gap-4">
                  <Icon size={28} strokeWidth={1} className="shrink-0 text-brass" />
                  <div>
                    <p
                      className="font-serif text-base font-light text-ink leading-tight"
                      style={{ fontFamily: '"Playfair Display", serif' }}
                    >
                      {b.title}
                    </p>
                    <p className="mt-1 font-sans text-[11px] uppercase tracking-[0.2em] text-ink/50">
                      {b.subtitle}
                    </p>
                  </div>
                </div>
              );
            })}
          </section>

          {/* ===================================================== */}
          {/* DOSSIÊ — Sobre                                          */}
          {/* ===================================================== */}
          <section className="py-20 md:py-24">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <DossieEyebrow>SOBRE</DossieEyebrow>
                <h2
                  className="mt-5 font-serif text-3xl md:text-4xl font-light text-ink leading-[1.05]"
                  style={{ fontFamily: '"Playfair Display", serif' }}
                >
                  Por dentro <span className="italic text-brass">desta peça.</span>
                </h2>
              </div>
              <div className="lg:col-span-8">
                {product.description?.length ? (
                  <div className="leading-relaxed">
                    <PortableText value={product.description} />
                  </div>
                ) : (
                  <p className="font-sans text-base font-light leading-relaxed text-ink/75">
                    Peça desenhada para integrar funcionalidade, durabilidade e elegância.
                    Acabamento autoral, materiais nobres selecionados e curadoria Mondez em cada detalhe —
                    do desenho à entrega dedicada.
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Vídeo (se houver) */}
          {product.videoUrl && (
            <div className="pb-16">
              <ProductVideo url={product.videoUrl} title={product.name} />
            </div>
          )}

          {/* ===================================================== */}
          {/* MATERIAIS — grid 2x2                                    */}
          {/* ===================================================== */}
          <section className="border-t border-gray-200 py-20 md:py-24">
            <DossieEyebrow>MATERIAIS</DossieEyebrow>
            <h2
              className="mt-5 font-serif text-3xl md:text-4xl font-light text-ink leading-[1.05]"
              style={{ fontFamily: '"Playfair Display", serif' }}
            >
              Composição & origem.
            </h2>
            <div className="mt-12 grid gap-x-12 gap-y-10 md:grid-cols-2">
              {MATERIAL_BLOCKS.map((m) => (
                <div key={m.title}>
                  <h3
                    className="font-serif text-xl font-light text-ink"
                    style={{ fontFamily: '"Playfair Display", serif' }}
                  >
                    {m.title}
                  </h3>
                  <p className="mt-3 font-sans text-sm font-light leading-relaxed text-ink/70">
                    {m.text}
                  </p>
                </div>
              ))}
            </div>
            {product.materials && (
              <p className="mt-12 max-w-3xl font-sans text-sm font-light leading-relaxed text-ink/60 whitespace-pre-line">
                {product.materials}
              </p>
            )}
          </section>

          {/* ===================================================== */}
          {/* FABRICAÇÃO — linha do tempo                             */}
          {/* ===================================================== */}
          <section className="border-t border-gray-200 py-20 md:py-24">
            <DossieEyebrow>FABRICAÇÃO</DossieEyebrow>
            <h2
              className="mt-5 font-serif text-3xl md:text-4xl font-light text-ink leading-[1.05]"
              style={{ fontFamily: '"Playfair Display", serif' }}
            >
              Quatro etapas, <span className="italic text-brass">um ofício.</span>
            </h2>
            <div className="mt-14 flex flex-col gap-8 md:flex-row">
              {FAB_STEPS.map((s) => (
                <div key={s.n} className="flex-1 border-t border-ink/20 pt-6">
                  <span
                    className="font-serif text-6xl font-light leading-none text-brass"
                    style={{ fontFamily: '"Playfair Display", serif' }}
                  >
                    {s.n}
                  </span>
                  <h3
                    className="mt-5 font-serif text-xl font-light text-ink"
                    style={{ fontFamily: '"Playfair Display", serif' }}
                  >
                    {s.title}
                  </h3>
                  <p className="mt-3 font-sans text-sm font-light leading-relaxed text-ink/65">
                    {s.text}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* ===================================================== */}
          {/* ESPECIFICAÇÕES — lista rápida                           */}
          {/* ===================================================== */}
          <section className="border-t border-gray-200 py-20 md:py-24">
            <DossieEyebrow>ESPECIFICAÇÕES</DossieEyebrow>
            <h2
              className="mt-5 font-serif text-3xl md:text-4xl font-light text-ink leading-[1.05]"
              style={{ fontFamily: '"Playfair Display", serif' }}
            >
              Resumo rápido.
            </h2>
            <dl className="mt-10 grid gap-x-12 gap-y-6 md:grid-cols-2 lg:grid-cols-3">
              <div>
                <dt className="font-sans text-[10px] uppercase tracking-[0.3em] text-ink/40">Gaveta</dt>
                <dd className="mt-2 font-sans text-sm text-ink">Integrada</dd>
              </div>
              <div>
                <dt className="font-sans text-[10px] uppercase tracking-[0.3em] text-ink/40">Estrutura</dt>
                <dd className="mt-2 font-sans text-sm text-ink">Eucalipto maciço</dd>
              </div>
              <div>
                <dt className="font-sans text-[10px] uppercase tracking-[0.3em] text-ink/40">Acabamento</dt>
                <dd className="mt-2 font-sans text-sm text-ink">Verniz fosco PU</dd>
              </div>
              <div>
                <dt className="font-sans text-[10px] uppercase tracking-[0.3em] text-ink/40">Garantia</dt>
                <dd className="mt-2 font-sans text-sm text-ink">365 dias Mondez</dd>
              </div>
              <div>
                <dt className="font-sans text-[10px] uppercase tracking-[0.3em] text-ink/40">Devolução</dt>
                <dd className="mt-2 font-sans text-sm text-ink">Gratuita em 7 dias</dd>
              </div>
              <div>
                <dt className="font-sans text-[10px] uppercase tracking-[0.3em] text-ink/40">Entrega</dt>
                <dd className="mt-2 font-sans text-sm text-ink">
                  Frete grátis Sul/SP/RJ acima de {formatBRL(5490)}
                </dd>
              </div>
            </dl>
            {product.shippingInfo && (
              <p className="mt-10 max-w-3xl font-sans text-sm font-light leading-relaxed text-ink/60 whitespace-pre-line">
                {product.shippingInfo}
              </p>
            )}
          </section>

          {/* ===================================================== */}
          {/* TABELA DE CARACTERÍSTICAS — HTML real                   */}
          {/* ===================================================== */}
          <section id="ficha-tecnica" className="border-t border-gray-200 py-20 md:py-24">
            <DossieEyebrow>FICHA TÉCNICA</DossieEyebrow>
            <h2
              className="mt-5 font-serif text-3xl md:text-4xl font-light text-ink leading-[1.05]"
              style={{ fontFamily: '"Playfair Display", serif' }}
            >
              Características.
            </h2>

            <div className="mt-12 overflow-x-auto">
              <table className="w-full border-collapse font-sans text-sm">
                <thead>
                  <tr className="border-y border-gray-300">
                    {techRows.map((r) => (
                      <th
                        key={r.label}
                        className="px-4 py-4 text-left text-[10px] font-medium uppercase tracking-[0.2em] text-ink/50"
                      >
                        {r.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-gray-200">
                    {techRows.map((r) => (
                      <td key={r.label} className="px-4 py-5 text-ink/85 align-top">
                        {r.value}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* ===================================================== */}
          {/* BANNER GARANTIA                                         */}
          {/* ===================================================== */}
          <section className="my-20 md:my-24">
            <div className="bg-ink p-12 text-center text-alabaster md:p-16">
              <ShieldCheck size={32} strokeWidth={1} className="mx-auto text-brass" />
              <p className="mt-4 font-sans text-[10px] uppercase tracking-[0.4em] text-brass">
                ✦ Garantia Mondez
              </p>
              <h2
                className="mx-auto mt-5 max-w-2xl font-serif text-3xl md:text-4xl font-light leading-[1.1]"
                style={{ fontFamily: '"Playfair Display", serif' }}
              >
                Garantia de <span className="italic text-brass">365 dias</span> e devolução
                gratuita em até 7 dias.
              </h2>
              <p className="mx-auto mt-5 max-w-xl font-sans text-sm font-light text-alabaster/70">
                Se algo não estiver perfeito, nossa curadoria assume. Tranquilidade total
                para você receber, viver e decidir.
              </p>
            </div>
          </section>
        </div>

        {/* ===================================================== */}
        {/* RELACIONADOS — carrossel com setas                      */}
        {/* ===================================================== */}
        {product.relatedProducts?.length ? <RelatedProducts products={product.relatedProducts} /> : null}

        <SiteFooter />
      </main>
    </>
  );
};

export default ProductPage;