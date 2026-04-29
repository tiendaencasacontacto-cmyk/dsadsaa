import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";

import { sanityClient, PRODUCT_BY_SLUG_QUERY, type Product } from "@/lib/sanity";
import { useViewContent } from "@/lib/pixel";

import { ProductSeo } from "@/components/product/ProductSeo";
import { ProductGallery } from "@/components/product/ProductGallery";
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
import { SiteHeader } from "@/components/mondez/SiteHeader";
import { TrustFooter } from "@/components/mondez/TrustFooter";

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
        <TrustFooter />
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
        {/* Above the fold — split layout */}
        <section className="px-6 py-10 md:px-12 md:py-16 lg:px-20">
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-16">
            {/* LEFT: gallery */}
            <motion.div initial="hidden" animate="show" variants={fadeUp}>
              {product.gallery?.length ? (
                <ProductGallery images={product.gallery} productName={product.name} />
              ) : (
                <div className="aspect-[4/5] w-full bg-secondary" />
              )}
            </motion.div>

            {/* RIGHT: sticky info */}
            <motion.div
              initial="hidden"
              animate="show"
              variants={fadeUp}
              transition={{ duration: 0.6, ease, delay: 0.15 }}
              className="lg:sticky lg:top-28 lg:self-start"
            >
              {product.category && (
                <p className="font-sans text-[10px] tracking-[0.4em] text-brass mb-6 uppercase">
                  — {product.category}
                </p>
              )}
              <div className="flex items-start justify-between gap-4">
                <h1
                  className="font-serif text-4xl md:text-5xl lg:text-6xl font-light leading-[1.05] text-ink"
                  style={{ fontFamily: '"Playfair Display", serif' }}
                >
                  {product.name}
                </h1>
                <WishlistHeart productId={product._id} productName={product.name} />
              </div>

              <div className="mt-3 flex items-center gap-4">
                {product.sku && (
                  <p className="font-sans text-[11px] uppercase tracking-[0.3em] text-ink/40">
                    SKU · {product.sku}
                  </p>
                )}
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

              {/* Quick facts */}
              <ul className="mt-10 grid grid-cols-1 gap-3 border-t border-ink/10 pt-6 sm:grid-cols-2">
                <li className="font-sans text-xs text-ink/70">
                  <span className="block text-[10px] uppercase tracking-[0.25em] text-ink/40">Garantia</span>
                  {product.warranty || "365 dias"}
                </li>
                <li className="font-sans text-xs text-ink/70">
                  <span className="block text-[10px] uppercase tracking-[0.25em] text-ink/40">Montagem</span>
                  {product.isAssembled ? "Vai montado" : "Requer montagem"}
                </li>
                {product.materials && (
                  <li className="font-sans text-xs text-ink/70 sm:col-span-2">
                    <span className="block text-[10px] uppercase tracking-[0.25em] text-ink/40">Materiais</span>
                    {product.materials}
                  </li>
                )}
              </ul>
            </motion.div>
          </div>
        </section>

        {/* DOSSIÊ ABERTO — descrição, fotos extras e GIFs fluem aqui */}
        {product.description?.length ? (
          <section className="px-6 py-20 md:px-12 md:py-28 lg:px-20">
            <div className="mx-auto max-w-3xl">
              <p className="font-sans text-[10px] tracking-[0.4em] text-brass">— DOSSIÊ</p>
              <h2
                className="mt-4 font-serif text-3xl md:text-5xl font-light text-ink leading-[1.1]"
                style={{ fontFamily: '"Playfair Display", serif' }}
              >
                Por dentro <span className="italic text-brass">desta peça.</span>
              </h2>
              <div className="mt-12">
                <PortableText value={product.description} />
              </div>
            </div>
          </section>
        ) : null}

        {/* Vídeo (se houver) */}
        {product.videoUrl && <ProductVideo url={product.videoUrl} title={product.name} />}

        {/* Tabela de Especificações de Autor */}
        <ProductSpecsTable product={product} />

        {/* 5 Etapas de Fabricação */}
        <ManufacturingGrid steps={product.manufacturingSteps} />

        {/* Calculadora de CEP + WhatsApp */}
        <CepCalculator productName={product.name} productSku={product.sku} />

        {product.shippingInfo && (
          <section className="border-t border-ink/10 bg-background px-6 py-12 md:px-10">
            <div className="mx-auto max-w-3xl">
              <p className="font-sans text-[10px] tracking-[0.4em] text-brass">— PRAZO & CONDIÇÕES</p>
              <p className="mt-6 whitespace-pre-line font-sans text-sm text-ink/70 leading-relaxed">
                {product.shippingInfo}
              </p>
            </div>
          </section>
        )}

        {/* Relacionados */}
        {product.relatedProducts?.length ? <RelatedProducts products={product.relatedProducts} /> : null}

        <TrustFooter />
      </main>
    </>
  );
};

export default ProductPage;
