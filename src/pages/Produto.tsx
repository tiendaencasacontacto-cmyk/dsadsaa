import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Star,
  FileDown,
  Check,
  Truck,
  ShieldCheck,
  Leaf,
  Heart,
  Ruler,
} from "lucide-react";

import { sanityClient, PRODUCT_BY_SLUG_QUERY, type Product, type Benefit } from "@/lib/sanity";
import { useViewContent } from "@/lib/pixel";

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
import { ProductReviews } from "@/components/product/ProductReviews";
import { SiteHeader } from "@/components/mondez/SiteHeader";
import { SiteFooter } from "@/components/mondez/SiteFooter";

const ease = [0.76, 0, 0.24, 1] as const;
const fadeUp = {
  hidden: { y: 24, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { duration: 0.6, ease } },
};

const BENEFIT_ICONS = {
  check: Check,
  truck: Truck,
  shield: ShieldCheck,
  leaf: Leaf,
  star: Star,
  heart: Heart,
  ruler: Ruler,
} as const;

/** Defaults para a faixa de benefícios — usados se Sanity não tiver campo `benefits`. */
const DEFAULT_BENEFITS: Benefit[] = [
  { title: "Vai montado", description: "Pronto para uso ao chegar.", icon: "check" },
  { title: "Frete dedicado", description: "Entrega cuidadosa em todo Brasil.", icon: "truck" },
  { title: "Garantia 365 dias", description: "Cobertura total contra defeitos.", icon: "shield" },
  { title: "Materiais nobres", description: "Madeira maciça e ferragens premium.", icon: "leaf" },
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
      <main className="flex min-h-screen items-center justify-center bg-white">
        <p className="font-sans text-[10px] tracking-[0.4em] text-neutral-500">CARREGANDO…</p>
      </main>
    );
  }

  if (status === "not-found") {
    return (
      <>
        <SiteHeader />
        <main className="flex min-h-[70vh] flex-col items-center justify-center bg-white gap-6 px-6 text-center">
          <p className="font-sans text-[10px] tracking-[0.4em] text-brass">— 404</p>
          <h1
            className="font-serif text-3xl md:text-5xl text-neutral-900 font-light"
            style={{ fontFamily: '"Playfair Display", serif' }}
          >
            Produto não encontrado.
          </h1>
          <Link to="/produtos" className="font-sans text-[10px] uppercase tracking-[0.3em] text-neutral-900 hover:text-brass">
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
        <main className="flex min-h-[70vh] items-center justify-center bg-white px-6 text-center">
          <p className="font-sans text-sm text-neutral-700">
            Não foi possível carregar este produto. Tente novamente em instantes.
          </p>
        </main>
      </>
    );
  }

  const price = product.promotionalPrice ?? product.price ?? 0;
  const installmentCount = product.installmentCount ?? 10;
  const pixDiscount = product.pixDiscount ?? 10;
  const canonicalUrl =
    typeof window !== "undefined" ? `${window.location.origin}/produto/${product.slug.current}` : undefined;

  // Benefits — Sanity ou defaults
  const benefits = product.benefits?.length ? product.benefits : DEFAULT_BENEFITS;

  // Rating (Sanity ou fallback)
  const ratingAvg = product.ratingAverage ?? 5;
  const ratingCount =
    product.ratingCount ??
    (product.reviews?.length ?? 0);

  // Linhas da tabela técnica (mescla campos fixos + specifications dinâmicas)
  const baseRows: { label: string; value: string }[] = [];
  if (product.sku) baseRows.push({ label: "Código", value: product.sku });
  if (product.weight != null) baseRows.push({ label: "Peso (kg)", value: String(product.weight) });
  if (product.dimensions) baseRows.push({ label: "Dimensões", value: product.dimensions });
  if (product.materials) baseRows.push({ label: "Materiais", value: product.materials.split("\n")[0] });
  if (product.warranty) baseRows.push({ label: "Garantia", value: product.warranty });
  baseRows.push({ label: "Vai montado", value: product.isAssembled ? "Sim" : "Não — acompanha manual" });
  if (product.packageCount != null) baseRows.push({ label: "Qtd. de embalagens", value: String(product.packageCount) });

  const extraRows = (product.specifications ?? []).map((s) => ({ label: s.key, value: s.value }));
  const techRows = [...baseRows, ...extraRows];

  const hasDiscount =
    product.promotionalPrice != null &&
    product.price != null &&
    product.promotionalPrice < product.price;
  const discountPct = hasDiscount
    ? Math.round(((product.price! - product.promotionalPrice!) / product.price!) * 100)
    : 0;

  return (
    <>
      <ProductSeo product={product} canonicalUrl={canonicalUrl} />
      <SiteHeader />

      <main className="bg-white text-neutral-900">
        {/* ===================================================== */}
        {/* CONTAINER GLOBAL                                        */}
        {/* ===================================================== */}
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-12 pt-6 md:pt-10">
          {/* Breadcrumb */}
          <nav aria-label="breadcrumb" className="pb-6">
            <ol className="flex flex-wrap items-center gap-2 font-sans text-[10px] uppercase tracking-[0.3em] text-neutral-500">
              <li>
                <Link to="/" className="hover:text-brass transition-colors">Início</Link>
              </li>
              <li className="text-neutral-300">/</li>
              <li>
                <Link to="/produtos" className="hover:text-brass transition-colors">Catálogo</Link>
              </li>
              {product.category && (
                <>
                  <li className="text-neutral-300">/</li>
                  <li className="text-brass">{product.category}</li>
                </>
              )}
            </ol>
          </nav>

          {/* ===================================================== */}
          {/* HERO — split 7/5                                        */}
          {/* ===================================================== */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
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
                <p className="mb-3 font-sans text-[10px] uppercase tracking-[0.4em] text-brass">
                  — {product.category}
                </p>
              )}

              <div className="flex items-start justify-between gap-4">
                <h1
                  className="font-serif text-2xl sm:text-3xl lg:text-4xl font-light leading-[1.1] text-neutral-900"
                  style={{ fontFamily: '"Playfair Display", serif' }}
                >
                  {product.name}
                </h1>
                <WishlistHeart productId={product._id} productName={product.name} />
              </div>

              {/* SKU + rating + estoque */}
              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
                {product.sku && (
                  <p className="font-sans text-[11px] uppercase tracking-[0.3em] text-neutral-400">
                    SKU · {product.sku}
                  </p>
                )}
                <a
                  href="#avaliacoes"
                  className="flex items-center gap-1 hover:opacity-80 transition-opacity"
                  aria-label={`Avaliação ${ratingAvg} estrelas`}
                >
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      size={13}
                      strokeWidth={1.2}
                      className={
                        i < Math.round(ratingAvg)
                          ? "fill-amber-400 text-amber-400"
                          : "fill-neutral-200 text-neutral-200"
                      }
                    />
                  ))}
                  <span className="ml-2 font-sans text-[11px] text-neutral-600">
                    ({ratingCount} {ratingCount === 1 ? "avaliação" : "avaliações"})
                  </span>
                </a>
                <span className="inline-flex items-center gap-2 font-sans text-[10px] uppercase tracking-[0.3em] text-emerald-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                  Pronta entrega
                </span>
              </div>

              {/* Bloco de Preço */}
              {price > 0 && (
                <div className="mt-6">
                  {hasDiscount && (
                    <div className="flex items-center gap-3 mb-1">
                      <span className="font-sans text-sm text-neutral-400 line-through">
                        R$ {Number(product.price).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                      </span>
                      <span className="bg-emerald-600 text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-sm">
                        -{discountPct}%
                      </span>
                    </div>
                  )}
                  <FinancialShowcase
                    price={price}
                    originalPrice={undefined}
                    installmentCount={installmentCount}
                    pixDiscount={pixDiscount}
                  />
                </div>
              )}

              {/* Catálogo de Acabamentos */}
              {product.woodFinishes && product.woodFinishes.length > 0 && (
                <div className="mt-8">
                  <p className="font-sans text-[10px] uppercase tracking-[0.4em] text-neutral-400 mb-3">
                    Catálogo de Acabamentos
                  </p>
                  <WoodFinishSelector finishes={product.woodFinishes} />
                </div>
              )}

              {/* CTA principal */}
              <div className="mt-8">
                <WhatsAppCTA productName={product.name} />
                <p className="mt-3 text-center font-sans text-[10px] tracking-[0.3em] text-neutral-500">
                  RESPOSTA EM ATÉ 1H ÚTIL
                </p>

                {/* PDF — link sutil */}
                {product.pdfUrl && (
                  <a
                    href={product.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 flex items-center justify-center gap-2 font-sans text-[11px] uppercase tracking-[0.3em] text-neutral-600 hover:text-brass transition-colors"
                  >
                    <FileDown size={14} strokeWidth={1.3} />
                    Baixar ficha técnica (PDF)
                  </a>
                )}
              </div>

              {/* CEP */}
              <div className="mt-10 border-t border-neutral-200 pt-8">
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
        {/* FAIXA DE BENEFÍCIOS — verde (estilo referência)         */}
        {/* ===================================================== */}
        <div className="w-full bg-[#F4F8F2] border-y border-emerald-100 mt-16">
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-12 py-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              {benefits.map((b, i) => {
                const Icon = BENEFIT_ICONS[b.icon ?? "check"] ?? Check;
                return (
                  <div key={b._key ?? i} className="flex items-start gap-3">
                    <span className="flex-shrink-0 w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center">
                      <Icon size={16} strokeWidth={2} />
                    </span>
                    <div>
                      <h4 className="font-bold text-sm text-neutral-900 leading-tight">
                        {b.title}
                      </h4>
                      {b.description && (
                        <p className="text-xs text-neutral-600 mt-1 leading-relaxed">
                          {b.description}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ===================================================== */}
        {/* DESCRIÇÃO / SOBRE                                       */}
        {/* ===================================================== */}
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-12">
          <section className="py-16 md:py-20">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <p className="font-sans text-[10px] tracking-[0.4em] text-brass">✦ SOBRE</p>
                <h2
                  className="mt-4 font-serif text-3xl md:text-4xl font-light text-neutral-900 leading-[1.05]"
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
                  <p className="font-sans text-base font-light leading-relaxed text-neutral-700">
                    Peça desenhada para integrar funcionalidade, durabilidade e elegância.
                    Acabamento autoral, materiais nobres selecionados e curadoria Mondez em cada detalhe.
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
        {/* MATERIAIS — cards (vem do Sanity materialFeatures)      */}
        {/* ===================================================== */}
        {product.materialFeatures && product.materialFeatures.length > 0 && (
          <div className="w-full bg-[#F9F8F6] py-16 md:py-20">
            <div className="max-w-5xl mx-auto px-4 sm:px-6">
              <h2
                className="font-serif text-2xl md:text-3xl text-neutral-900 mb-10"
                style={{ fontFamily: '"Playfair Display", serif' }}
              >
                <span className="text-brass">✦</span> Materiais
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 md:gap-12">
                {product.materialFeatures.map((m, i) => (
                  <div key={m._key ?? i}>
                    <h3 className="font-bold text-neutral-900">{m.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                      {m.description}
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
        )}

        {/* ===================================================== */}
        {/* FABRICAÇÃO — etapas numeradas (Sanity)                  */}
        {/* ===================================================== */}
        {product.manufacturingSteps && product.manufacturingSteps.length > 0 && (
          <div className="w-full bg-white py-16 md:py-20">
            <div className="max-w-5xl mx-auto px-4 sm:px-6">
              <h2
                className="font-serif text-2xl md:text-3xl text-neutral-900 mb-10"
                style={{ fontFamily: '"Playfair Display", serif' }}
              >
                <span className="text-brass">✦</span> Fabricação
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                {product.manufacturingSteps.map((s, i) => (
                  <div key={s._key ?? i}>
                    <div
                      className="w-12 h-12 rounded-full border border-neutral-300 bg-[#F9F8F6] flex items-center justify-center font-serif text-xl text-neutral-800 mb-5"
                      style={{ fontFamily: '"Playfair Display", serif' }}
                    >
                      {i + 1}
                    </div>
                    <h3 className="font-bold text-neutral-900">{s.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                      {s.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ===================================================== */}
        {/* ESPECIFICAÇÕES — tabela técnica                         */}
        {/* ===================================================== */}
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-12">
          <section id="ficha-tecnica" className="max-w-4xl mx-auto py-16">
            <h2
              className="font-serif text-2xl md:text-3xl text-neutral-900 mb-8"
              style={{ fontFamily: '"Playfair Display", serif' }}
            >
              <span className="text-brass">✦</span> Especificações
            </h2>
            <div className="border-t border-neutral-200">
              {techRows.map((r, i) => (
                <div
                  key={`${r.label}-${i}`}
                  className="grid grid-cols-2 py-3 sm:py-4 border-b border-neutral-200 text-sm"
                >
                  <span className="text-neutral-500">{r.label}</span>
                  <span className="text-neutral-900 font-medium">{r.value}</span>
                </div>
              ))}
            </div>
            {product.shippingInfo && (
              <p className="mt-10 text-sm leading-relaxed text-neutral-600 whitespace-pre-line">
                {product.shippingInfo}
              </p>
            )}
          </section>

          {/* ===================================================== */}
          {/* AVALIAÇÕES                                              */}
          {/* ===================================================== */}
          {(product.reviews?.length || product.ratingCount) ? (
            <section id="avaliacoes" className="max-w-4xl mx-auto py-16">
              <h2
                className="font-serif text-2xl md:text-3xl text-neutral-900 mb-8"
                style={{ fontFamily: '"Playfair Display", serif' }}
              >
                <span className="text-brass">✦</span> Avaliações
              </h2>
              <ProductReviews
                average={product.ratingAverage}
                count={product.ratingCount}
                distribution={product.ratingDistribution}
                reviews={product.reviews}
              />
            </section>
          ) : null}

          {/* ===================================================== */}
          {/* BANNER GARANTIA                                         */}
          {/* ===================================================== */}
          <section className="my-16 md:my-20">
            <div className="bg-ink p-10 text-center text-alabaster md:p-16 rounded-sm">
              <ShieldCheck size={32} strokeWidth={1} className="mx-auto text-brass" />
              <p className="mt-4 font-sans text-[10px] uppercase tracking-[0.4em] text-brass">
                ✦ Garantia Mondez
              </p>
              <h2
                className="mx-auto mt-5 max-w-2xl font-serif text-2xl md:text-4xl font-light leading-[1.1]"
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
        {/* RELACIONADOS — carrossel                                */}
        {/* ===================================================== */}
        {product.relatedProducts?.length ? (
          <RelatedProducts products={product.relatedProducts} />
        ) : null}

        <SiteFooter />
      </main>
    </>
  );
};

export default ProductPage;
