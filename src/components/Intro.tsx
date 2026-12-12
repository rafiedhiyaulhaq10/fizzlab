import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useInView } from "../lib/utils";
import { useStore } from "../store";
import { Sticker } from "./ui";
import CanSVG from "./CanSVG";

gsap.registerPlugin(ScrollTrigger);

const WORDS: [string, boolean][] = [
  ["Made", false],
  ["with", false],
  ["real fruit,", true],
  ["a", false],
  ["little", false],
  ["acid,", false],
  ["a", false],
  ["lot", false],
  ["of", false],
  ["bubbles.", true],
  ["Four", false],
  ["flavors.", false],
  ["Zero", false],
  ["boring.", false],
];

export default function Intro() {
  const ref = useRef<HTMLElement>(null);
  const txt = useRef<HTMLParagraphElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const can = useRef<HTMLDivElement>(null);
  const on = useInView(txt, { margin: "0px 0px -15% 0px" });
  const flavorId = useStore((s) => s.flavorId);
  const reduce = useStore((s) => s.reduceMotion);

  useEffect(() => {
    if (reduce || !ref.current) return;
    const ctx = gsap.context(() => {
      const st = { trigger: ref.current!, start: "top bottom", end: "bottom top", scrub: true };
      gsap.fromTo(track.current, { xPercent: 0 }, { xPercent: -30, ease: "none", scrollTrigger: st });
      gsap.fromTo(can.current, { yPercent: 18, rotate: 4 }, { yPercent: -22, rotate: -14, ease: "none", scrollTrigger: st });
    }, ref);
    return () => ctx.revert();
  }, [reduce]);

  return (
    <section id="intro" ref={ref} className="relative overflow-hidden bg-cream py-24 text-ink md:py-40">
      <div className="grid-lines pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
      <div className="meta relative mx-4 mb-10 flex items-center gap-3 md:mx-8">
        <span>00</span>
        <span className="h-px w-10 bg-current" />
        <span>The lab note</span>
      </div>

      <p
        ref={txt}
        data-in={on}
        className="word-reveal relative z-10 mx-4 max-w-[19ch] font-display text-[clamp(2.1rem,6.4vw,6.4rem)] font-bold leading-[1.08] tracking-tight md:mx-8 md:max-w-[22ch]"
        style={{ fontWeight: 700 }}
      >
        {WORDS.map(([w, hl], i) => (
          <span key={i} className="w">
            <span style={{ ["--d" as string]: `${i * 55}ms` }} className={hl ? "hl" : ""}>
              {w}
            </span>
            {"\u00A0"}
          </span>
        ))}
      </p>

      <div ref={can} className="pointer-events-none absolute -right-2 top-1/2 z-0 hidden w-[22vw] max-w-[300px] -translate-y-1/2 md:block" aria-hidden="true">
        <CanSVG flavor={flavorId} className="h-auto w-full drop-shadow-[0_20px_0_rgba(20,20,20,0.1)]" />
      </div>
      <Sticker text="0 ARTIFICIAL COLOR ✺ REAL FRUIT ✺ " center="✺" bg="var(--f-bg)" fg="var(--f-ink)" className="absolute bottom-24 right-6 z-10 w-24 -rotate-12 md:bottom-28 md:right-[24vw] md:w-36" />

      <div className="relative z-10 mt-16 flex items-center gap-6 px-4 md:mt-24 md:px-8">
        <span className="meta max-w-[28ch]">Loud on flavor. Quiet on sugar. — Not your grandma’s soda.</span>
      </div>

      <div className="pointer-events-none mt-14 overflow-hidden select-none md:mt-24" aria-hidden="true">
        <div ref={track} className="font-display text-[clamp(4rem,14vw,12rem)] leading-none whitespace-nowrap outline-text-thin text-ink">
          COLD ✺ CRISP ✺ COLORFUL ✺ COLD ✺ CRISP ✺ COLORFUL ✺
        </div>
      </div>
    </section>
  );
}
