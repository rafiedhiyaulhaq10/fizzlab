import { useEffect, useLayoutEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useStore } from "./store";
import { applyTheme, lenisRef } from "./lib/utils";
import { Header, MobileBar } from "./components/Header";
import Hero from "./components/Hero";
import Intro from "./components/Intro";
import Flavors from "./components/Flavors";
import FlavorDetail from "./components/FlavorDetail";
import Ingredients from "./components/Ingredients";
import Anatomy from "./components/Anatomy";
import Packs from "./components/Packs";
import { Footer, Marquee, Reviews, Story } from "./components/Story";
import CartDrawer from "./components/CartDrawer";
import Checkout from "./components/Checkout";
import Cursor from "./components/Cursor";
import PageTransition from "./components/PageTransition";

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const reduce = useStore((s) => s.reduceMotion);
  const msg = useStore((s) => s.lastMsg);

  useLayoutEffect(() => {
    applyTheme(useStore.getState().flavorId);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("reduce-motion", reduce);
  }, [reduce]);

  // smooth scrolling (Lenis) wired to ScrollTrigger
  useEffect(() => {
    if (reduce) {
      lenisRef.current = null;
      return;
    }
    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reduce]);

  // refresh triggers once fonts / layout settle
  useEffect(() => {
    const r = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(r);
    window.addEventListener("load", r);
    return () => window.removeEventListener("load", r);
  }, []);

  return (
    <>
      <a href="#flavors" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[400] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-cream">
        Skip to flavors
      </a>
      <Header />
      <main>
        <Hero />
        <Intro />
        <Flavors />
        <FlavorDetail />
        <Ingredients />
        <Anatomy />
        <Packs />
        <Story />
        <Marquee />
        <Reviews />
      </main>
      <Footer />
      <MobileBar />
      <CartDrawer />
      <Checkout />
      <PageTransition />
      <Cursor />
      <div aria-live="polite" role="status" className="sr-only-live">
        {msg}
      </div>
    </>
  );
}
