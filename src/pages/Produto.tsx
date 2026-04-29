import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ChevronDown,
  FileDown,
  Heart,
  Leaf,
  MessageCircle,
  Minus,
  Plus,
  Ruler,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
  Check,
} from "lucide-react";

import { sanityClient, PRODUCT_BY_SLUG_QUERY, type Product, type Benefit } from "@/lib/sanity";
import { formatBRL } from "@/lib/format";
import { useViewContent } from "@/lib/pixel";

import { ProductSeo } from "@/components/product/ProductSeo";
import { ProductGalleryHero } from "@/components/product/ProductGalleryHero";
import { WhatsAppCTA } from "@/components/product/WhatsAppCTA";
import { ProductVideo } from "@/components/product/ProductVideo";
import { RelatedProducts } from "@/components/product/RelatedProducts";
import { PortableText } from "@/components/product/PortableText";
import { WoodFinishSelector } from "@/components/product/WoodFinishSelector";
import { CepCalculator } from "@/components/product/CepCalculator";
import { WishlistHeart } from "@/components/product/WishlistHeart";
import { ProductReviews } from "@/components/product/ProductReviews";
import { SiteHeader } from "@/components/mondez/SiteHeader";
import { SiteFooter } from "@/components/mondez/SiteFooter";

const BENEFIT_ICONS = {
  check: Check,
  truck: Truck,
  shield: ShieldCheck,
  leaf: Leaf,
  star: Star,
  heart: Heart,
  ruler: Ruler,
} as const;

const makeSanityDrivenBenefits = (product: Product): Benefit[] => {
  if (product.benefits?.length) return product.benefits;

  return [
    {
      title: product.isAssembled ? "Vai montado" : "Montagem orientada",
      description: product.isAssembled ? "Pronto para uso ao receber." : "Acompanha instruções e suporte.",
      icon: "check",
    },
    product.shippingInfo
      ? { title: "Entrega personalizada", description: product.shippingInfo.split("\n")[0], icon: "truck" }
      : null,
    product.warranty ? { title: "Garantia", description: product.warranty, icon: "shield" } : null,
    product.materials ? { title: "Materiais selecionados", description: product.materials.split("\n")[0], icon: "leaf" } : null,
  ].filter(Boolean) as Benefit[];
};

const Stars = ({ value, size = 13 }: { value: number; size?: number }) => (
  <div className="flex items-center gap-0.5" aria-label={`${value} de 5 estrelas`}>
    {Array.from({ length: 5 }).map((_, i) => (
      <Star
        key={i}
        size={size}
        strokeWidth={1.2}
        className={i < Math.round(value) ? "fill-atelier-star text-atelier-star" : "fill-muted text-muted"}
      />
    ))}
  </div>
);

const ProductPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "not-found" | "error">("loading");
  const [quantity, setQuantity] = useState(1);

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

  const pageData = useMemo(() => {
    if (!product) return null;

    const price = product.promotionalPrice ?? product.price ?? 0;
    const hasDiscount = product.promotionalPrice != null && product.price != null && product.promotionalPrice < product.price;
    const discountPct = hasDiscount ? Math.round(((product.price! - product.promotionalPrice!) / product.price!) * 100) : 0;
    const installmentCount = product.installmentCount ?? 10;
    const pixDiscount = product.pixDiscount ?? 10;
    const ratingAvg = product.ratingAverage ?? (product.reviews?.length ? 5 : 0);
    const ratingCount = product.ratingCount ?? product.reviews?.length ?? 0;
    const benefits = makeSanityDrivenBenefits(product);

    const specificationRows = [
      product.sku ? { label: "Código", value: product.sku } : null,
      product.dimensions ? { label: "Dimensões", value: product.dimensions } : null,
      product.weight != null ? { label: "Peso", value: `${product.weight} kg` } : null,
      product.materials ? { label: "Materiais", value: product.materials.split("\n")[0] } : null,
      product.warranty ? { label: "Garantia", value: product.warranty } : null,
      product.packageCount != null ? { label: "Volumes", value: String(product.packageCount) } : null,
      { label: "Montagem", value: product.isAssembled ? "Produto entregue montado" : "Requer montagem" },
      ...(product.specifications ?? []).map((spec) => ({ label: spec.key, value: spec.value })),
    ].filter(Boolean) as { label: string; value: string }[];

    const canonicalUrl = typeof window !== "undefined" ? `${window.location.origin}/produto/${product.slug.current}` : undefined;

    return { price, hasDiscount, discountPct, installmentCount, pixDiscount, ratingAvg, ratingCount, benefits, specificationRows, canonicalUrl };
  }, [product]);

  if (status === "loading") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background">
        <p className="font-sans text-[10px] uppercase tracking-[0.35em] text-muted-foreground">Carregando…</p>
      </main>
    );
  }

  if (status === "not-found") {
    return (
      <>
        <SiteHeader />
        <main className="flex min-h-[70vh] flex-col items-center justify-center gap-6 bg-background px-6 text-center">
          <p className="font-sans text-[10px] uppercase tracking-[0.35em] text-brass">Produto indisponível</p>
          <h1 className="font-serif text-3xl font-normal text-foreground md:text-5xl">Produto não encontrado.</h1>
          <Link to="/produtos" className="font-sans text-[11px] uppercase tracking-[0.25em] text-foreground hover:text-brass">
            Voltar ao catálogo
          </Link>
        </main>
        <SiteFooter />
      </>
    );
  }

  if (status === "error" || !product || !pageData) {
    return (
      <>
        <SiteHeader />
        <main className="flex min-h-[70vh] items-center justify-center bg-background px-6 text-center">
          <p className="font-sans text-sm text-muted-foreground">Não foi possível carregar este produto. Tente novamente em instantes.</p>
        </main>
        <SiteFooter />
      </>
    );
  }

  const {
    price,
    hasDiscount,
    discountPct,
    installmentCount,
    pixDiscount,
    ratingAvg,
    ratingCount,
    benefits,
    specificationRows,
    canonicalUrl,
  } = pageData;

  const installmentValue = installmentCount > 0 && price > 0 ? price / installmentCount : 0;
  const pixPrice = pixDiscount > 0 && price > 0 ? price * (1 - pixDiscount / 100) : 0;

  return (
    <>
      <ProductSeo product={product} canonicalUrl={canonicalUrl} />
      <SiteHeader />

      <main className="bg-background text-foreground">
        <div className="border-y border-atelier-line bg-atelier-nav text-atelier-nav-foreground">
          <div className="mx-auto flex max-w-[1180px] items-center justify-center gap-6 overflow-x-auto px-4 py-2 scrollbar-none md:justify-between">
            {["Móveis", "Iluminação", "Decoração", "Ambientes", "Outlet"].map((item) => (
              <Link key={item} to="/produtos" className="flex-shrink-0 font-sans text-[10px] uppercase tracking-[0.22em] opacity-80 transition-opacity hover:opacity-100">
                {item}
              </Link>
            ))}
          </div>
        </div>

        <section className="mx-auto max-w-[1180px] px-3 py-5 sm:px-4 md:py-8 lg:px-0">
          <nav aria-label="breadcrumb" className="mb-3 px-1">
            <ol className="flex flex-wrap items-center gap-2 font-sans text-[10px] text-muted-foreground">
              <li><Link to="/" className="hover:text-brass">Início</Link></li>
              <li>/</li>
              <li><Link to="/produtos" className="hover:text-brass">Produtos</Link></li>
              {product.category && <li className="text-foreground">/ {product.category}</li>}
            </ol>
          </nav>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(360px,0.9fr)] lg:items-start">
            <div className="relative">
              {hasDiscount && (
                <div className="absolute left-3 top-3 z-20 flex h-12 w-12 items-center justify-center rounded-full bg-ink text-center font-sans text-[9px] font-bold uppercase leading-tight tracking-[0.08em] text-alabaster shadow-md">
                  {discountPct}%<br />off
                </div>
              )}
              <ProductGalleryHero images={product.gallery || []} productName={product.name} />
            </div>

            <aside className="border border-border bg-card p-4 shadow-[0_8px_24px_hsl(var(--ink)/0.08)] sm:p-5 lg:sticky lg:top-24">
              <div className="mb-3 flex items-start justify-between gap-4">
                <div>
                  {product.sku && <p className="mb-2 font-sans text-[10px] uppercase tracking-[0.22em] text-muted-foreground">Código: {product.sku}</p>}
                  <h1 className="font-serif text-[1.35rem] font-normal leading-tight text-foreground md:text-2xl">
                    {product.name}
                  </h1>
                </div>
                <WishlistHeart productId={product._id} productName={product.name} />
              </div>

              <a href="#avaliacoes" className="mb-4 flex flex-wrap items-center gap-2 border-b border-border pb-3 text-xs text-muted-foreground hover:text-foreground">
                <Stars value={ratingAvg || 5} />
                <span>{ratingAvg ? ratingAvg.toFixed(1).replace(".", ",") : "5,0"}</span>
                <span>·</span>
                <span>{ratingCount || 0} avaliações</span>
              </a>

              {price > 0 && (
                <div className="border-b border-border pb-4">
                  {hasDiscount && (
                    <div className="mb-1 flex items-center gap-2">
                      <span className="font-sans text-xs text-muted-foreground line-through">{formatBRL(product.price!)}</span>
                      <span className="bg-atelier-sale px-2 py-0.5 font-sans text-[10px] font-bold uppercase tracking-[0.12em] text-foreground">
                        {discountPct}% off
                      </span>
                    </div>
                  )}
                  <p className="font-serif text-3xl font-normal leading-none text-foreground md:text-4xl">{formatBRL(price)}</p>
                  {installmentCount > 0 && (
                    <p className="mt-2 font-sans text-xs text-muted-foreground">
                      em até <strong className="font-semibold text-foreground">{installmentCount}x de {formatBRL(installmentValue)}</strong> sem juros
                    </p>
                  )}
                  {pixDiscount > 0 && (
                    <p className="mt-1 font-sans text-xs text-muted-foreground">
                      ou <strong className="font-semibold text-foreground">{formatBRL(pixPrice)}</strong> no Pix
                    </p>
                  )}
                </div>
              )}

              {product.woodFinishes && product.woodFinishes.length > 0 && (
                <div className="border-b border-border pb-5">
                  <WoodFinishSelector finishes={product.woodFinishes} />
                </div>
              )}

              <div className="mt-4 flex items-center gap-3">
                <span className="font-sans text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">Quantidade</span>
                <div className="ml-auto grid h-10 grid-cols-3 border border-border">
                  <button type="button" onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="flex w-10 items-center justify-center text-muted-foreground hover:text-foreground" aria-label="Diminuir quantidade">
                    <Minus size={14} strokeWidth={1.4} />
                  </button>
                  <span className="flex w-10 items-center justify-center border-x border-border font-sans text-sm text-foreground">{quantity}</span>
                  <button type="button" onClick={() => setQuantity((q) => q + 1)} className="flex w-10 items-center justify-center text-muted-foreground hover:text-foreground" aria-label="Aumentar quantidade">
                    <Plus size={14} strokeWidth={1.4} />
                  </button>
                </div>
              </div>

              <a
                href={`https://wa.me/555430675192?text=${encodeURIComponent(`Olá, tenho interesse no produto ${product.name}. Quantidade: ${quantity}.`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 flex w-full items-center justify-center gap-2 bg-atelier-nav px-5 py-3.5 font-sans text-sm font-semibold text-atelier-nav-foreground transition-colors hover:bg-ink"
              >
                <ShoppingCart size={17} strokeWidth={1.5} />
                Adicionar ao orçamento
              </a>

              <WhatsAppCTA productName={product.name} />

              <div className="mt-4 border border-atelier-line bg-atelier-ivory p-3">
                <div className="flex items-start gap-3">
                  <Truck size={18} strokeWidth={1.4} className="mt-0.5 text-brass" />
                  <div className="min-w-0 flex-1">
                    <p className="font-sans text-xs font-semibold uppercase tracking-[0.12em] text-foreground">Aproveite a entrega dedicada</p>
                    {product.shippingInfo && <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{product.shippingInfo.split("\n")[0]}</p>}
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <CepCalculator productName={product.name} productSku={product.sku} variant="inline" />
              </div>

              {product.pdfUrl && (
                <a href={product.pdfUrl} target="_blank" rel="noopener noreferrer" className="mt-4 flex items-center justify-center gap-2 font-sans text-[11px] uppercase tracking-[0.2em] text-muted-foreground hover:text-brass">
                  <FileDown size={14} strokeWidth={1.4} />
                  Baixar ficha técnica
                </a>
              )}
            </aside>
          </div>
        </section>

        <section className="mx-auto max-w-[1180px] px-3 pb-8 sm:px-4 lg:px-0">
          <details open className="border border-border bg-card shadow-[0_2px_12px_hsl(var(--ink)/0.04)]">
            <summary className="flex cursor-pointer list-none items-center justify-between border-b border-border px-4 py-3 font-sans text-xs font-medium text-foreground [&::-webkit-details-marker]:hidden">
              Descrição do produto
              <ChevronDown size={16} strokeWidth={1.4} />
            </summary>
            <div className="p-4 md:p-6">
              <h2 className="font-serif text-xl font-normal leading-snug text-foreground md:text-2xl">{product.name}</h2>
              {benefits.length > 0 && (
                <div className="mt-5 grid grid-cols-1 border border-atelier-line bg-atelier-ivory md:grid-cols-4">
                  {benefits.slice(0, 4).map((benefit, index) => {
                    const Icon = BENEFIT_ICONS[benefit.icon ?? "check"] ?? Check;
                    return (
                      <div key={benefit._key ?? `${benefit.title}-${index}`} className="border-b border-atelier-line p-3 md:border-b-0 md:border-r last:border-r-0">
                        <Icon size={17} strokeWidth={1.5} className="mb-2 text-brass" />
                        <p className="font-sans text-xs font-semibold text-foreground">{benefit.title}</p>
                        {benefit.description && <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{benefit.description}</p>}
                      </div>
                    );
                  })}
                </div>
              )}

              {product.description?.length ? (
                <div className="mt-5 text-sm leading-relaxed text-muted-foreground">
                  <PortableText value={product.description} />
                </div>
              ) : product.materials ? (
                <p className="mt-5 text-sm leading-relaxed text-muted-foreground whitespace-pre-line">{product.materials}</p>
              ) : null}

              {product.materialFeatures && product.materialFeatures.length > 0 && (
                <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-4">
                  {product.materialFeatures.slice(0, 4).map((feature, index) => (
                    <div key={feature._key ?? `${feature.title}-${index}`} className="border border-atelier-line bg-background p-3">
                      <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.12em] text-brass">{feature.title}</p>
                      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{feature.description}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </details>

          {product.videoUrl && (
            <div className="mt-4 border border-border bg-card p-3 md:p-4">
              <ProductVideo url={product.videoUrl} title={product.name} />
            </div>
          )}
        </section>

        {product.materialFeatures && product.materialFeatures.length > 0 && (
          <section className="mx-auto max-w-[1180px] px-3 pb-8 sm:px-4 lg:px-0">
            <details open className="border border-border bg-card">
              <summary className="flex cursor-pointer list-none items-center justify-between border-b border-border px-4 py-3 font-sans text-xs font-medium text-foreground [&::-webkit-details-marker]:hidden">
                Características
                <ChevronDown size={16} strokeWidth={1.4} />
              </summary>
              <div className="grid grid-cols-1 gap-0 p-4 md:grid-cols-2 md:p-6">
                {product.materialFeatures.map((feature, index) => (
                  <div key={feature._key ?? `${feature.title}-full-${index}`} className="border-b border-border py-4 md:px-4">
                    <div className="flex gap-3">
                      <Leaf size={17} strokeWidth={1.4} className="mt-0.5 text-brass" />
                      <div>
                        <h3 className="font-sans text-sm font-semibold text-foreground">{feature.title}</h3>
                        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{feature.description}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </details>
          </section>
        )}

        {product.manufacturingSteps && product.manufacturingSteps.length > 0 && (
          <section className="mx-auto max-w-[1180px] px-3 pb-8 sm:px-4 lg:px-0">
            <details open className="border border-border bg-card">
              <summary className="flex cursor-pointer list-none items-center justify-between border-b border-border px-4 py-3 font-sans text-xs font-medium text-foreground [&::-webkit-details-marker]:hidden">
                Fabricação
                <ChevronDown size={16} strokeWidth={1.4} />
              </summary>
              <div className="p-4 md:p-6">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {product.manufacturingSteps.map((step, index) => (
                    <div key={step._key ?? `${step.title}-${index}`} className="border border-atelier-line bg-background p-4">
                      <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-full bg-atelier-nav font-serif text-sm text-atelier-nav-foreground">
                        {index + 1}
                      </div>
                      <h3 className="font-sans text-sm font-semibold text-foreground">{step.title}</h3>
                      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{step.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </details>
          </section>
        )}

        <section className="mx-auto max-w-[1180px] px-3 pb-8 sm:px-4 lg:px-0">
          <details open className="border border-border bg-card">
            <summary className="flex cursor-pointer list-none items-center justify-between border-b border-border px-4 py-3 font-sans text-xs font-medium text-foreground [&::-webkit-details-marker]:hidden">
              Informações técnicas
              <ChevronDown size={16} strokeWidth={1.4} />
            </summary>
            <div className="p-4 md:p-6">
              <div className="overflow-hidden border border-border">
                {specificationRows.map((row, index) => (
                  <div key={`${row.label}-${index}`} className="grid grid-cols-[42%_1fr] border-b border-border last:border-b-0 text-sm">
                    <div className="bg-muted/35 px-3 py-2 text-muted-foreground">{row.label}</div>
                    <div className="px-3 py-2 font-medium text-foreground">{row.value}</div>
                  </div>
                ))}
              </div>
              {product.shippingInfo && <p className="mt-4 border border-atelier-line bg-atelier-ivory p-3 text-xs leading-relaxed text-muted-foreground whitespace-pre-line">{product.shippingInfo}</p>}
            </div>
          </details>
        </section>

        <section id="avaliacoes" className="mx-auto max-w-[1180px] px-3 pb-8 sm:px-4 lg:px-0">
          <details open className="border border-border bg-card">
            <summary className="flex cursor-pointer list-none items-center justify-between border-b border-border px-4 py-3 font-sans text-xs font-medium text-foreground [&::-webkit-details-marker]:hidden">
              Avaliações
              <ChevronDown size={16} strokeWidth={1.4} />
            </summary>
            <div className="p-4 md:p-6">
              {(product.reviews?.length || product.ratingCount) ? (
                <ProductReviews average={product.ratingAverage} count={product.ratingCount} distribution={product.ratingDistribution} reviews={product.reviews} />
              ) : (
                <div className="flex flex-col gap-2 text-sm text-muted-foreground md:flex-row md:items-center">
                  <Stars value={5} />
                  <span>As avaliações deste produto podem ser cadastradas no Sanity.</span>
                </div>
              )}
            </div>
          </details>
        </section>

        {product.relatedProducts?.length ? <RelatedProducts products={product.relatedProducts} /> : null}

        <div className="fixed right-0 top-1/2 z-30 hidden -translate-y-1/2 bg-brass px-2 py-5 text-atelier-nav-foreground shadow-lg lg:block [writing-mode:vertical-rl]">
          <a href={`https://wa.me/555430675192?text=${encodeURIComponent(`Olá, tenho interesse no produto ${product.name}.`)}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 font-sans text-[10px] uppercase tracking-[0.2em]">
            <MessageCircle size={14} strokeWidth={1.5} /> Atendimento
          </a>
        </div>

        <SiteFooter />
      </main>
    </>
  );
};

export default ProductPage;
