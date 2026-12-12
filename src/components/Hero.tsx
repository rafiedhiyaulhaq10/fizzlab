import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FLAVOR_MAP } from "../data";
import { useStore } from "../store";
import Bubbles from "./Bubbles";
import CanStage from "./CanStage";
import { FlavorSwitcher, Sticker } from "./ui";

gsap.registerPlugin(ScrollTrigger);

function BigWord({ text, base = 0, outline = false }: { text: string; base?: number; outline?: boolean }) {
  return (
    <span className={`fizz-hover inline-block ${outline ? "outline-text" : ""}`} aria-label={text}>
      {text.split("").map((c, i) => (
        <span key={i} className="letter" aria-hidden="true">
          <span className="fizz-char" style={{ ["--d" as string]: `${base + i * 120}ms`, ["--i" as string]: i }}>
            {c}
          </span>
        </span>
      ))}
    </span>
  );
}

export default function Hero() {
  const flavorId = useStore((s) => s.flavorId);
  const navigate = useStore((s) => s.navigate);
  const reduce = useStore((s) => s.reduceMotion);
  const f = FLAVOR_MAP[flavorId];
  const root = useRef<HTMLElement>(null);
  const fizz = useRef<HTMLDivElement>(null);
  const lab = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [shake, setShake] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setReady(true), 120);
    return () => clearTimeout(t);
  }, []);

  // flavor change → typography fizzes
  useEffect(() => {
    setShake(true);
    const t = setTimeout(() => setShake(false), 900);
    return () => clearTimeout(t);
  }, [flavorId]);

  useEffect(() => {
    if (reduce || !root.current) return;
    const ctx = gsap.context(() => {
      const st = { trigger: root.current!, start: "top top", end: "bottom top", scrub: true };
      gsap.to(fizz.current, { xPercent: -14, ease: "none", scrollTrigger: st });
      gsap.to(lab.current, { xPercent: 14, ease: "none", scrollTrigger: st });
    }, root);
    return () => ctx.revert();
  }, [reduce]);

  return (
    <section
      id="top"
      ref={root}
      data-in={ready}
      className="grain relative flex min-h-[100svh] flex-col overflow-hidden bg-flavor text-flavor-ink"
    >
      <Bubbles base={26} />
      <div className="grid-lines pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />

      {/* oversized type */}
      <div className={`pointer-events-none absolute inset-x-0 top-[13svh] z-0 select-none leading-[0.8] md:top-[11svh] ${shake ? "fizz-now" : ""}`}>
        <div ref={fizz} className="font-display text-[clamp(5.5rem,23vw,24rem)] -ml-[1.5vw] whitespace-nowrap">
          <BigWord text="FIZZ" base={150} />
        </div>
      </div>
      <h1 className="sr-only">FIZZLAB — Small-batch sparkling soda. Crack a color.</h1>

      <CanStage className="absolute left-1/2 top-[11svh] z-10 h-[56svh] w-[min(94vw,640px)] -translate-x-1/2 md:top-[9svh] md:h-[78svh]" />

      <div className={`pointer-events-none absolute inset-x-0 top-[13svh] z-20 select-none leading-[0.8] md:top-[11svh] ${shake ? "fizz-now" : ""}`}>
        <div ref={lab} className="mt-[0.78em] text-right font-display text-[clamp(5.5rem,23vw,24rem)] -mr-[1vw] whitespace-nowrap">
          <BigWord text="LAB" outline base={650} />
        </div>
      </div>

      <Sticker
        text="REAL FRUIT ✺ 0 ARTIFICIAL COLOR ✺ "
        center="0%"
        bg="var(--cream)"
        className="absolute right-4 top-[24svh] z-30 w-20 rotate-12 md:right-[7vw] md:top-[30svh] md:w-32"
      />

      {/* info */}
      <div className="relative z-30 mt-auto grid items-end gap-6 px-4 pb-28 pt-10 md:grid-cols-[1fr_auto_1fr] md:px-8 md:pb-10">
        <div className="max-w-sm">
          <p className="meta mb-2">Small-batch sparkling soda</p>
          <p className="meta mb-4 opacity-90">330 ml / {f.kcal} kcal / real fruit</p>
          <p className="font-display text-2xl uppercase leading-none md:text-4xl">Crack a color.</p>
          <p className="mt-3 text-sm font-medium" aria-live="polite">
            Now: <b>{f.name}</b> — {f.tagline}
          </p>
        </div>
        <div className="hidden md:block">
          <p className="meta mb-3 text-center">Pick a flavor — change the world</p>
          <FlavorSwitcher variant="pills" className="justify-center" />
        </div>
        <div className="flex flex-wrap gap-3 md:justify-end">
          <button type="button" className="btn btn-ink" data-cursor="OPEN" onClick={() => navigate("packs")}>
            Shop the pack →
          </button>
          <button type="button" className="btn btn-line" data-cursor="OPEN" onClick={() => navigate("flavors")}>
            Pick a flavor ↓
          </button>
        </div>
      </div>
    </section>
  );
}
