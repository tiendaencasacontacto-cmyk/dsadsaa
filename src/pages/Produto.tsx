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
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12 pt-12">
          {/* Breadcrumb */}
          <nav aria-label="breadcrumb" className="pb-6">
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
          {/* HERO — split grid-cols-12 (7 / 5)                       */}
          {/* ===================================================== */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
            {/* Galeria */}
            <motion.div
              initial="hidden"
              animate="show"
              variants={fadeUp}
              className="lg:col-span-7"
            >
              <ProductGalleryHero images={product.gallery || []} productName={product.name} />
            </motion.div>

            {/* Buy Box sticky */}
            <motion.aside
              initial="hidden"
              animate="show"
              variants={fadeUp}
              transition={{ duration: 0.6, ease, delay: 0.15 }}
              className="lg:col-span-5 lg:sticky lg:top-28 lg:self-start"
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

        </div>

        {/* ===================================================== */}
        {/* 1. FAIXA DE BENEFÍCIOS                                  */}
        {/* ===================================================== */}
        <div className="max-w-[1400px] mx-auto px-6 border-y border-neutral-200 py-10 my-16">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {BENEFITS.map((b) => {
              const Icon = b.icon;
              return (
                <div key={b.title} className="flex flex-col items-start">
                  <Icon size={24} strokeWidth={1.5} className="text-neutral-900" />
                  <h4 className="font-bold text-sm text-neutral-900 mt-4">
                    {b.title}
                  </h4>
                  <p className="text-sm text-neutral-500 mt-1">
                    {b.subtitle}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="max-w-[1400px] mx-auto px-6 lg:px-12">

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

        </div>

        {/* ===================================================== */}
        {/* 2. SECÇÃO DE MATERIAIS — fundo bege full-width          */}
        {/* ===================================================== */}
        <div className="w-full bg-[#F9F8F6] py-20">
          <div className="max-w-5xl mx-auto px-6">
            <h2
              className="font-serif text-3xl text-neutral-900 mb-12"
              style={{ fontFamily: '"Playfair Display", serif' }}
            >
              <span className="text-brass">✦</span> Materiais
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              {MATERIAL_BLOCKS.map((m) => (
                <div key={m.title}>
                  <h3 className="font-bold text-neutral-900">
                    {m.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-neutral-600">
                    {m.text}
                  </p>
                </div>
              ))}
            </div>
            {product.materials && (
              <p className="mt-12 max-w-3xl text-sm leading-relaxed text-neutral-600 whitespace-pre-line">
                {product.materials}
              </p>
            )}
          </div>
        </div>

        {/* ===================================================== */}
        {/* 3. SECÇÃO DE FABRICAÇÃO — círculos CSS                  */}
        {/* ===================================================== */}
        <div className="w-full bg-white py-20">
          <div className="max-w-5xl mx-auto px-6">
            <h2
              className="font-serif text-3xl text-neutral-900 mb-4"
              style={{ fontFamily: '"Playfair Display", serif' }}
            >
              <span className="text-brass">✦</span> Fabricação
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mt-12">
              {FAB_STEPS.map((s) => (
                <div key={s.n}>
                  <div
                    className="w-12 h-12 rounded-full border border-neutral-300 bg-[#F9F8F6] flex items-center justify-center font-serif text-xl text-neutral-800 mb-6"
                    style={{ fontFamily: '"Playfair Display", serif' }}
                  >
                    {s.n}
                  </div>
                  <h3 className="font-bold text-neutral-900">
                    {s.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                    {s.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="max-w-[1400px] mx-auto px-6 lg:px-12">

          {/* ===================================================== */}
          {/* 4. ESPECIFICAÇÕES — tabela grid limpa                   */}
          {/* ===================================================== */}
          <section id="ficha-tecnica" className="py-16">
            <h2
              className="font-serif text-2xl mb-6 text-stone-900"
              style={{ fontFamily: '"Playfair Display", serif' }}
            >
              <span className="text-brass">✦</span> Especificações
            </h2>
            <div className="border-t border-stone-200">
              {techRows.map((r) => (
                <div
                  key={r.label}
                  className="grid grid-cols-2 border-b border-stone-200 py-3 text-sm"
                >
                  <span className="font-sans text-stone-500">{r.label}</span>
                  <span className="font-sans text-stone-900 font-medium">{r.value}</span>
                </div>
              ))}
            </div>
            {product.shippingInfo && (
              <p className="mt-10 max-w-3xl font-sans text-sm leading-relaxed text-stone-600 whitespace-pre-line">
                {product.shippingInfo}
              </p>
            )}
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