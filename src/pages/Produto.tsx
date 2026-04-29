import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Star } from "lucide-react";

import { sanityClient, PRODUCT_BY_SLUG_QUERY, type Product } from "@/lib/sanity";
import { useViewContent } from "@/lib/pixel";

import { ProductSeo } from "@/components/product/ProductSeo";
import { ProductGalleryHero } from "@/components/product/ProductGalleryHero";
import { WhatsAppCTA } from "@/components/product/WhatsAppCTA";
import { ProductVideo } from "@/components/product/ProductVideo";
import { RelatedProducts } from "@/components/product/RelatedProducts";
import { PortableText } from "@/components/product/PortableText";
import { FinancialShowcase } from "@/components/product/FinancialShowcase";
import { ProductSpecsTable } from "@/components/product/ProductSpecsTable";
import { ManufacturingGrid } from "@/components/product/ManufacturingGrid";
import { WoodFinishSelector } from "@/components/product/WoodFinishSelector";
import { CepCalculator } from "@/components/product/CepCalculator";
import { WishlistHeart } from "@/components/product/WishlistHeart";
import { BenefitsStrip } from "@/components/product/BenefitsStrip";
import { SiteHeader } from "@/components/mondez/SiteHeader";
import { SiteFooter } from "@/components/mondez/SiteFooter";

const ease = [0.76, 0, 0.24, 1] as const;
const fadeUp = {
  hidden: { y: 24, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { duration: 0.6, ease } },
};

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

  return (
    <>
      <ProductSeo product={product} canonicalUrl={canonicalUrl} />

      <SiteHeader />

      <main className="bg-background text-ink">
        {/* Breadcrumb minimal */}
        <nav
          aria-label="breadcrumb"
          className="px-6 py-5 md:px-12 lg:px-20"
        >
          <ol className="mx-auto flex max-w-7xl items-center gap-2 font-sans text-[10px] uppercase tracking-[0.3em] text-ink/50">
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

        {/* HERO — Split: 60% galeria (mestre + thumbs) / 40% box compra sticky */}
        <section className="px-6 pb-16 pt-4 md:px-12 md:pb-24 md:pt-6 lg:px-20">
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-20">
            {/* LEFT 60%: galeria com imagem mestre + thumbnails */}
            <motion.div
              initial="hidden"
              animate="show"
              variants={fadeUp}
              className="lg:col-span-7"
            >
              <ProductGalleryHero
                images={product.gallery || []}
                productName={product.name}
              />
            </motion.div>

            {/* RIGHT 40%: box de compra sticky — sem bordas pesadas, hierarquia tipográfica */}
            <motion.aside
              initial="hidden"
              animate="show"
              variants={fadeUp}
              transition={{ duration: 0.6, ease, delay: 0.15 }}
              className="lg:col-span-5 lg:sticky lg:top-28 lg:self-start"
            >
              {product.category && (
                <p className="font-sans text-[10px] tracking-[0.4em] text-brass mb-6 uppercase">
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

              {/* SKU + avaliação */}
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

              <WoodFinishSelector finishes={product.woodFinishes} />

              <div className="mt-10">
                <WhatsAppCTA productName={product.name} />
                <p className="mt-4 text-center font-sans text-[10px] tracking-[0.3em] text-ink/50">
                  RESPOSTA EM ATÉ 1H ÚTIL
                </p>
              </div>

              {/* CEP minimalista no box de compra */}
              <div className="mt-12 border-t border-gray-200 pt-8">
                <CepCalculator
                  productName={product.name}
                  productSku={product.sku}
                  variant="inline"
                />
              </div>
            </motion.aside>
          </div>
        </section>

        {/* Faixa de benefícios — 4 colunas */}
        <BenefitsStrip />

        {/* DOSSIÊ ABERTO — estilo revista, com ✦ */}
        {product.description?.length ? (
          <section className="px-6 py-28 md:px-12 md:py-40 lg:px-20">
            <div className="mx-auto max-w-3xl">
              <p className="font-sans text-[10px] tracking-[0.4em] text-brass">✦ SOBRE</p>
              <h2
                className="mt-5 font-serif text-3xl md:text-5xl font-light text-ink leading-[1.05]"
                style={{ fontFamily: '"Playfair Display", serif' }}
              >
                Por dentro <span className="italic text-brass">desta peça.</span>
              </h2>
              <div className="mt-14 leading-relaxed">
                <PortableText value={product.description} />
              </div>
            </div>
          </section>
        ) : null}

        {/* Vídeo (se houver) */}
        {product.videoUrl && <ProductVideo url={product.videoUrl} title={product.name} />}

        {/* Materiais & Cuidados (sub-seção do dossiê) */}
        {product.materials && (
          <section className="px-6 pb-24 md:px-12 lg:px-20">
            <div className="mx-auto max-w-3xl">
              <p className="font-sans text-[10px] tracking-[0.4em] text-brass">✦ MATERIAIS</p>
              <h2
                className="mt-5 font-serif text-3xl md:text-4xl font-light text-ink leading-[1.05]"
                style={{ fontFamily: '"Playfair Display", serif' }}
              >
                Composição & origem.
              </h2>
              <p className="mt-8 font-sans text-base font-light leading-relaxed text-ink/75 whitespace-pre-line">
                {product.materials}
              </p>
            </div>
          </section>
        )}

        {/* Ficha técnica minimalista */}
        <ProductSpecsTable product={product} />

        {/* 5 Etapas de Fabricação — fundo cinza-gelo */}
        <ManufacturingGrid steps={product.manufacturingSteps} />

        {product.shippingInfo && (
          <section className="bg-background px-6 py-24 md:px-12 md:py-28 lg:px-20">
            <div className="mx-auto max-w-3xl">
              <p className="font-sans text-[10px] tracking-[0.4em] text-brass">✦ PRAZO & CONDIÇÕES</p>
              <p className="mt-6 whitespace-pre-line font-sans text-base font-light text-ink/75 leading-relaxed">
                {product.shippingInfo}
              </p>
            </div>
          </section>
        )}

        {/* Relacionados */}
        {product.relatedProducts?.length ? <RelatedProducts products={product.relatedProducts} /> : null}

        <SiteFooter />
      </main>
    </>
  );
};

export default ProductPage;
