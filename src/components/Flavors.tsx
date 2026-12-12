import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FLAVORS, type Flavor } from "../data";
import { useStore } from "../store";
import { flyToCart, lenisRef, rp, softSwitch } from "../lib/utils";
import { AddButton, MaskLines } from "./ui";
import Bubbles from "./Bubbles";
import CanSVG from "./CanSVG";

gsap.registerPlugin(ScrollTrigger);

function Panel({ f, active }: { f: Flavor; active: boolean }) {
  const addCan = useStore((s) => s.addCan);
  const tilt = useRef<HTMLDivElement>(null);
  const reduce = useStore((s) => s.reduceMotion);

  const onMove = (e: React.PointerEvent) => {
    if (reduce || !tilt.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    tilt.current.style.transform = `perspective(900px) rotateY(${px * 26}deg) rotateX(${-py * 14}deg) scale(1.04)`;
  };
  const onLeave = () => {
    if (tilt.current) tilt.current.style.transform = "";
  };

  return (
    <article
      data-in={active}
      aria-label={`${f.index} ${f.name}`}
      className="relative flex h-auto min-h-[100svh] w-screen shrink-0 snap-center flex-col gap-4 overflow-hidden px-5 pb-32 pt-24 md:block md:h-[100svh] md:min-h-0 md:p-0"
    >
      <p className="meta md:absolute md:left-16 md:top-28">
        {f.index} / 04 — {f.mood}
      </p>

      <h3 className="relative z-0 font-display text-[clamp(2.7rem,9.4vw,10.5rem)] uppercase leading-[0.86] md:absolute md:left-14 md:top-[20%]">
        <MaskLines lines={[f.lines[0], <span key="b" className="outline-text">{f.lines[1]}</span>]} active={active} step={140} />
      </h3>

      <div
        className={`group relative z-10 mx-auto -mt-2 h-[40svh] w-[60vw] transition-all duration-[900ms] ease-[cubic-bezier(.2,.9,.2,1)] md:absolute md:left-[56%] md:top-1/2 md:mt-0 md:h-[70svh] md:w-[34vw] md:-translate-x-1/2 md:-translate-y-1/2 ${
          active ? "scale-100 rotate-0 opacity-100" : "scale-75 -rotate-12 opacity-0"
        }`}
        data-cursor="SIP"
        onPointerMove={onMove}
        onPointerLeave={onLeave}
      >
        <div ref={tilt} className="flex h-full w-full items-center justify-center transition-transform duration-200 ease-out">
          <CanSVG flavor={f.id} className="can-shake h-full w-auto drop-shadow-[0_26px_0_rgba(0,0,0,0.14)]" />
        </div>
        {/* bubbles from the can */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-[30%] bottom-1/2 top-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          {Array.from({ length: 7 }).map((_, i) => (
            <span
              key={i}
              className="absolute bottom-0 block rounded-full border-2 border-current bg-white/20"
              style={{
                left: `${(i * 37) % 100}%`,
                width: 8 + (i % 3) * 6,
                height: 8 + (i % 3) * 6,
                animation: `bubble-up ${1.6 + (i % 4) * 0.4}s ${i * 0.22}s infinite`,
              }}
            />
          ))}
        </div>
      </div>

      <div className="relative z-20 md:absolute md:bottom-20 md:right-16 md:w-[320px]">
        <p className="font-display text-2xl uppercase leading-[1.05] md:text-3xl">{f.tagline}</p>
        <ul className="meta mt-4 flex flex-wrap gap-x-2 gap-y-1" aria-label="Tasting notes">
          {f.notes.map((n, i) => (
            <li key={n} className="flex items-center gap-2">
              {n}
              {i < f.notes.length - 1 && <span aria-hidden="true">/</span>}
            </li>
          ))}
        </ul>
        <div className="mt-5 flex items-center gap-4">
          <span className="font-display text-2xl">{rp(f.price)}</span>
          <AddButton
            label="Add to cart"
            onAdd={(el) => {
              addCan(f.id, 1);
              flyToCart(el, f.id);
            }}
          />
        </div>
      </div>
    </article>
  );
}

export default function Flavors() {
  const section = useRef<HTMLElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const stRef = useRef<ScrollTrigger | null>(null);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);
  const [pinned, setPinned] = useState(false);

  const sync = useCallback((i: number) => {
    if (i === activeRef.current) return;
    activeRef.current = i;
    setActive(i);
    softSwitch(FLAVORS[i].id);
  }, []);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      setPinned(true);
      const dist = () => Math.max(0, track.current!.scrollWidth - window.innerWidth);
      const tw = gsap.to(track.current, {
        x: () => -dist(),
        ease: "none",
        scrollTrigger: {
          trigger: section.current,
          pin: true,
          scrub: true,
          start: "top top",
          end: () => "+=" + dist(),
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (!self.isActive) return;
            sync(Math.min(3, Math.round(self.progress * 3)));
          },
        },
      });
      stRef.current = tw.scrollTrigger ?? null;
      return () => {
        stRef.current = null;
        setPinned(false);
      };
    });
    return () => mm.revert();
  }, [sync]);

  // swipe carousel (tablet / mobile)
  useEffect(() => {
    const w = wrap.current;
    if (!w) return;
    const onScroll = () => {
      if (window.innerWidth >= 1024) return;
      const i = Math.round(w.scrollLeft / w.clientWidth);
      sync(Math.max(0, Math.min(3, i)));
    };
    w.addEventListener("scroll", onScroll, { passive: true });
    return () => w.removeEventListener("scroll", onScroll);
  }, [sync]);

  const goTo = (i: number) => {
    const st = stRef.current;
    if (st && window.innerWidth >= 1024) {
      const y = st.start + ((st.end - st.start) * i) / 3;
      if (lenisRef.current) lenisRef.current.scrollTo(y, { duration: 1.2 });
      else window.scrollTo({ top: y, behavior: "smooth" });
    } else {
      wrap.current?.scrollTo({ left: i * wrap.current.clientWidth, behavior: "smooth" });
    }
  };

  return (
    <section id="flavors" ref={section} className="grain relative overflow-hidden bg-flavor text-flavor-ink lg:h-screen">
      <Bubbles base={16} />
      <div className="grid-lines pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
      <h2 className="sr-only">Flavors</h2>

      <div ref={wrap} className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto lg:h-full lg:snap-none lg:overflow-hidden" data-lenis-prevent-touch>
        <div ref={track} className="flex lg:h-full lg:w-[400vw]">
          {FLAVORS.map((f, i) => (
            <Panel key={f.id} f={f} active={active === i} />
          ))}
        </div>
      </div>

      {/* progress nav */}
      <div className="pointer-events-none absolute inset-x-0 bottom-6 z-30 hidden justify-center md:flex">
        <nav className="pointer-events-auto flex items-center gap-2 rounded-full border-2 border-current bg-flavor p-1.5" aria-label="Jump to flavor">
          {FLAVORS.map((f, i) => (
            <button
              key={f.id}
              type="button"
              onClick={() => goTo(i)}
              aria-current={active === i}
              className={`rounded-full px-4 py-2 font-mono text-[0.7rem] font-bold uppercase tracking-wider transition-colors ${active === i ? "bg-[var(--f-ink)] text-[var(--f-bg)]" : "hover:bg-black/10"}`}
            >
              {f.index} {f.short}
            </button>
          ))}
        </nav>
      </div>
      <p className="meta pointer-events-none absolute right-5 top-[5.4rem] z-30 md:hidden">
        0{active + 1} / 04 · swipe →
      </p>
      {pinned && (
        <p className="meta pointer-events-none absolute right-16 top-28 z-30 hidden lg:block" aria-hidden="true">
          Scroll ↓ to slide →
        </p>
      )}
    </section>
  );
}
