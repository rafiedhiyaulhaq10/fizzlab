import { useEffect, useRef } from "react";
import gsap from "gsap";
import { useStore } from "../store";
import { lenisRef, scrollToId } from "../lib/utils";
import CanSVG from "./CanSVG";

export default function PageTransition() {
  const nonce = useStore((s) => s.pt.nonce);
  const flavorId = useStore((s) => s.flavorId);
  const root = useRef<HTMLDivElement>(null);
  const can = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    if (!nonce || !root.current || !can.current) return;
    const el = root.current;
    const c = can.current;
    const { pt, reduceMotion } = useStore.getState();
    const jump = () => {
      if (pt.target === "top") {
        window.scrollTo({ top: 0 });
        lenisRef.current?.scrollTo(0, { immediate: true });
      } else scrollToId(pt.target, true);
    };
    tl.current?.kill();
    el.style.visibility = "visible";
    el.style.pointerEvents = "auto";
    const done = () => {
      el.style.visibility = "hidden";
      el.style.pointerEvents = "none";
    };
    const t = gsap.timeline({ onComplete: done });
    if (reduceMotion) {
      t.set(el, { clipPath: "inset(0% 0% 0% 0%)", opacity: 0 })
        .set(c, { scale: 1, rotate: 0 })
        .to(el, { opacity: 1, duration: 0.25 })
        .add(jump)
        .to(el, { opacity: 0, duration: 0.3, delay: 0.1 });
    } else {
      t.set(el, { clipPath: "inset(100% 0% 0% 0%)", opacity: 1 })
        .set(c, { scale: 0, rotate: -40 })
        .to(el, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.65, ease: "power3.inOut" })
        .to(c, { scale: 1, rotate: 0, duration: 0.55, ease: "back.out(2.2)" }, "-=0.2")
        .add(jump)
        .to({}, { duration: 0.3 })
        .to(c, { scale: 0, rotate: 30, duration: 0.25, ease: "power2.in" })
        .to(el, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.65, ease: "power3.inOut" }, "-=0.05");
    }
    tl.current = t;
    return () => {
      t.kill();
    };
  }, [nonce]);

  return (
    <div
      ref={root}
      aria-hidden="true"
      className="pointer-events-none invisible fixed inset-0 z-[90] flex flex-col items-center justify-center gap-6 bg-flavor text-flavor-ink"
    >
      <div ref={can} className="flex flex-col items-center gap-4">
        <CanSVG flavor={flavorId} className="h-[42vh] max-h-[360px] w-auto drop-shadow-[0_20px_0_rgba(0,0,0,0.12)]" />
        <span className="meta">Crack a color.</span>
      </div>
    </div>
  );
}
