import { lazy, Suspense } from "react";
import { Hero } from "@/components/mondez/Hero";

// Above-the-fold: eager. Everything else is code-split.
const Cursor = lazy(() => import("@/components/mondez/Cursor").then((m) => ({ default: m.Cursor })));
const Preloader = lazy(() => import("@/components/mondez/Preloader").then((m) => ({ default: m.Preloader })));
const SmoothScroll = lazy(() => import("@/components/mondez/SmoothScroll").then((m) => ({ default: m.SmoothScroll })));
const Manifesto = lazy(() => import("@/components/mondez/Manifesto").then((m) => ({ default: m.Manifesto })));
const Collections = lazy(() => import("@/components/mondez/Collections").then((m) => ({ default: m.Collections })));
const Heritage = lazy(() => import("@/components/mondez/Heritage").then((m) => ({ default: m.Heritage })));
const LocationMap = lazy(() => import("@/components/mondez/LocationMap").then((m) => ({ default: m.LocationMap })));
const InstagramShowcase = lazy(() => import("@/components/mondez/Instagram").then((m) => ({ default: m.InstagramShowcase })));
const Concierge = lazy(() => import("@/components/mondez/Concierge").then((m) => ({ default: m.Concierge })));
const Footer = lazy(() => import("@/components/mondez/Footer").then((m) => ({ default: m.Footer })));

const Index = () => {
  return (
    <div className="cursor-luxury">
      <Suspense fallback={null}>
        <SmoothScroll />
        <Preloader />
        <Cursor />
      </Suspense>
      <div className="grain-overlay" aria-hidden />
      <main className="bg-background text-ink overflow-hidden">
        <Hero />
        <Suspense fallback={<div />}>
          <Manifesto />
          <Collections />
          <Heritage />
          <LocationMap />
          <InstagramShowcase />
          <Footer />
        </Suspense>
      </main>
      <Suspense fallback={null}>
        <Concierge />
      </Suspense>
    </div>
  );
};

export default Index;
