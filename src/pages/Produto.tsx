import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";

import { sanityClient, PRODUCT_BY_SLUG_QUERY, type Product } from "@/lib/sanity";
import { formatBRL } from "@/lib/format";
import { useViewContent } from "@/lib/pixel";

import { ProductSeo } from "@/components/product/ProductSeo";
import { ProductGallery } from "@/components/product/ProductGallery";
import { ProductAccordion } from "@/components/product/ProductAccordion";
import { WhatsAppCTA } from "@/components/product/WhatsAppCTA";
import { ProductVideo } from "@/components/product/ProductVideo";
import { RelatedProducts } from "@/components/product/RelatedProducts";
import { PortableText } from "@/components/product/PortableText";
import { Footer } from "@/components/mondez/Footer";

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

  // Fire ViewContent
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
      <main className="flex min-h-screen flex-col items-center justify-center bg-background gap-6 px-6 text-center">
        <p className="font-sans text-[10px] tracking-[0.4em] text-brass">— 404</p>
        <h1 className="font-serif text-3xl md:text-5xl text-ink font-light">Produto não encontrado.</h1>
        <Link to="/" className="font-sans text-[10px] uppercase tracking-[0.3em] text-ink hover:text-brass">
          ← Voltar à curadoria
        </Link>
      </main>
    );
  }

  if (status === "error" || !product) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background px-6 text-center">
        <p className="font-sans text-sm text-ink/70">
          Não foi possível carregar este produto. Tente novamente em instantes.
        </p>
      </main>
    );
  }

  const price = product.promotionalPrice ?? product.price;
  const hasPromo = product.promotionalPrice != null && product.price != null && product.promotionalPrice < product.price;
  const canonicalUrl = typeof window !== "undefined" ? `${window.location.origin}/produto/${product.slug.current}` : undefined;

  // Build accordion sections — skip empties (regra de ouro)
  const sections = [
    product.description?.length
      ? { id: "desc", title: "Descrição", content: <PortableText value={product.description} /> }
      : null,
    product.specifications?.length
      ? {
          id: "spec",
          title: "Especificações",
          content: (
            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {product.specifications.map((s) => (
                <div key={s._key || s.key} className="flex justify-between border-b border-ink/5 py-2">
                  <dt className="text-ink/60">{s.key}</dt>
                  <dd className="text-ink">{s.value}</dd>
                </div>
              ))}
            </dl>
          ),
        }
      : null,
    product.shippingInfo?.trim()
      ? { id: "ship", title: "Frete e entrega", content: <p className="whitespace-pre-line">{product.shippingInfo}</p> }
      : null,
  ].filter(Boolean) as { id: string; title: string; content: React.ReactNode }[];

  return (
    <>
      <ProductSeo product={product} canonicalUrl={canonicalUrl} />
      <div className="grain-overlay" aria-hidden />

      <main className="bg-background text-ink overflow-hidden">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between bg-background/85 px-6 py-5 backdrop-blur-md md:px-10">
          <Link
            to="/"
            data-cursor="hover"
            className="flex items-center gap-3 font-sans text-[10px] uppercase tracking-[0.3em] text-ink/70 transition-colors hover:text-brass"
          >
            <ArrowLeft size={14} strokeWidth={1.2} />
            Voltar
          </Link>
          <span className="font-serif text-lg italic text-brass">Mondez</span>
        </header>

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
              className="lg:sticky lg:top-24 lg:self-start"
            >
              <p className="font-sans text-[10px] tracking-[0.4em] text-brass mb-6">— PEÇA AUTORAL</p>
              <h1
                className="font-serif text-4xl md:text-5xl lg:text-6xl font-light leading-[1.05] text-ink"
                style={{ fontFamily: '"Playfair Display", serif' }}
              >
                {product.name}
              </h1>

              {price != null && (
                <div className="mt-8 flex items-baseline gap-4">
                  <span className="font-serif text-3xl font-light text-ink">{formatBRL(price)}</span>
                  {hasPromo && (
                    <span className="font-sans text-sm text-ink/40 line-through">{formatBRL(product.price!)}</span>
                  )}
                </div>
              )}

              <div className="mt-8 h-[1px] w-16 bg-brass/60" />

              <div className="mt-10">
                <WhatsAppCTA productName={product.name} />
                <p className="mt-4 text-center font-sans text-[10px] tracking-[0.3em] text-ink/50">
                  RESPOSTA EM ATÉ 1H ÚTIL
                </p>
              </div>

              <div className="mt-12">
                <ProductAccordion sections={sections} />
              </div>
            </motion.div>
          </div>
        </section>

        {/* Vídeo (se houver) */}
        {product.videoUrl && <ProductVideo url={product.videoUrl} title={product.name} />}

        {/* Relacionados */}
        {product.relatedProducts?.length ? <RelatedProducts products={product.relatedProducts} /> : null}

        <Footer />
      </main>
    </>
  );
};

export default ProductPage;
