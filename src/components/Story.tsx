import { useLayoutEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { NAV, REVIEWS, type Review } from "../data";
import { useStore } from "../store";
import { FlavorDot, MaskLines, SectionLabel, Sticker, FlavorSwitcher } from "./ui";
import { MotionToggle, SoundToggle } from "./Header";
import Bubbles from "./Bubbles";

const VALUES = [
  { n: "01", t: "Real fruit", d: "10–14% pressed juice in every can. Never from concentrate, never from a powder.", cls: "bg-flavor text-flavor-ink" },
  { n: "02", t: "Low sugar", d: "3–5 g of cane sugar per can. Loud on flavor, quiet on sugar.", cls: "bg-ink text-cream" },
  { n: "03", t: "Recyclable can", d: "100% recycled aluminium that goes back around, forever. Cold in minutes.", cls: "bg-white/70 text-ink" },
];

export function Story() {
  return (
    <section id="story" className="relative overflow-hidden bg-cream px-4 py-24 text-ink md:px-8 md:py-36">
      <div className="grid-lines pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
      <div className="relative">
        <SectionLabel n="06" className="mb-6">
          Story / The lab
        </SectionLabel>
        <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:items-end">
          <h2 className="font-display text-[clamp(2.6rem,8.4vw,8rem)] uppercase leading-[0.9]">
            <MaskLines lines={["A tiny lab.", <span key="a" className="hl">Four big</span>, "flavors."]} step={120} />
          </h2>
          <div className="relative">
            <Sticker text="BATCH NO.047 ✺ SMALL-BATCH ✺ " center="047" bg="var(--f-bg)" fg="var(--f-ink)" className="absolute -top-24 right-0 hidden w-28 rotate-12 md:block" />
            <p className="max-w-md text-lg leading-relaxed">
              FIZZLAB started in a kitchen-turned-lab with a secondhand carbonator and one obsession: soda that tastes like the fruit, not the candy.
              112 test recipes later, we kept four. We make them in small batches, so every can stays loud on flavor and quiet on sugar.
            </p>
          </div>
        </div>

        <ul className="mt-14 grid gap-4 md:grid-cols-3">
          {VALUES.map((v) => (
            <li key={v.n} className={`flex min-h-[260px] flex-col justify-between rounded-[2rem] border-2 border-ink p-6 transition-transform duration-300 hover:-translate-y-2 hover:rotate-[-1deg] md:p-8 ${v.cls}`}>
              <span className="meta">{v.n}</span>
              <div>
                <h3 className="mb-3 font-display text-3xl uppercase leading-none md:text-4xl">{v.t}</h3>
                <p className="text-base leading-relaxed opacity-90">{v.d}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Marquee() {
  const row = (rev: boolean, outline: boolean) => (
    <div className="marquee-pause overflow-hidden" aria-hidden="true">
      <div className={`marquee-track ${rev ? "rev" : ""}`}>
        {[0, 1].map((k) => (
          <div key={k} className={`flex shrink-0 items-center gap-6 pr-6 font-display text-[clamp(3rem,8vw,7.5rem)] uppercase leading-[1.05] ${outline ? "outline-text-thin text-accent" : "text-cream"}`}>
            {(rev ? ["Extra fizz", "Real fruit", "Low sugar", "Extra fizz", "Real fruit", "Low sugar"] : ["Real fruit", "Low sugar", "Extra fizz", "Real fruit", "Low sugar", "Extra fizz"]).map((t, i) => (
              <span key={i} className="flex items-center gap-6">
                {t}
                <span className="text-accent" style={{ WebkitTextStroke: 0, WebkitTextFillColor: "currentColor" }}>
                  ✺
                </span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
  return (
    <div className="overflow-hidden bg-ink py-6 md:py-10" role="presentation">
      <p className="sr-only">Real fruit. Low sugar. Extra fizz.</p>
      {row(false, false)}
      {row(true, true)}
    </div>
  );
}

function Stars({ n }: { n: number }) {
  return (
    <span aria-label={`${n} out of 5 stars`} className="tracking-widest">
      {"★".repeat(n)}
      <span className="opacity-30">{"★".repeat(5 - n)}</span>
    </span>
  );
}

const CARD_STYLES = ["bg-flavor text-flavor-ink", "bg-white text-ink", "bg-ink text-cream"];

function ReviewCard({ r, i }: { r: Review; i: number }) {
  return (
    <figure className={`flex h-full w-full flex-col justify-between gap-5 rounded-[1.6rem] border-2 border-ink p-5 shadow-[0_6px_0_#141414] ${CARD_STYLES[i % 3]}`}>
      <div className="flex items-center justify-between text-sm">
        <Stars n={r.stars} />
        <span className="meta flex items-center gap-1.5">
          <FlavorDot id={r.flavor} size={12} /> fav
        </span>
      </div>
      <blockquote className="font-display text-lg font-bold leading-snug tracking-tight">“{r.quote}”</blockquote>
      <figcaption className="meta">
        {r.name} — {r.city}
      </figcaption>
    </figure>
  );
}

const POS = [
  { l: 1, t: 2, r: -4 },
  { l: 27, t: 12, r: 3 },
  { l: 52, t: 0, r: -2 },
  { l: 75, t: 10, r: 5 },
  { l: 4, t: 52, r: 4 },
  { l: 29, t: 56, r: -5 },
  { l: 53, t: 50, r: 3 },
  { l: 76, t: 58, r: -3 },
];

type Bounds = { left: number; right: number; top: number; bottom: number };

const NO_BOUNDS: Bounds = { left: 0, right: 0, top: 0, bottom: 0 };
/** A tilted / scaled card draws wider than its layout box — keep this much slack. */
const EDGE = 26;

export function Reviews() {
  const board = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const z = useRef(10);
  const [bounds, setBounds] = useState<Bounds[]>([]);

  // Keep every sticker inside the board. We measure plain layout boxes, so the
  // card tilt or a hover scale can never skew the limits.
  useLayoutEffect(() => {
    const measure = () => {
      const b = board.current;
      if (!b) return;
      setBounds(
        cards.current.map((el) =>
          el
            ? {
                left: -el.offsetLeft + EDGE,
                right: b.clientWidth - el.offsetLeft - el.offsetWidth - EDGE,
                top: -el.offsetTop + EDGE,
                bottom: b.clientHeight - el.offsetTop - el.offsetHeight - EDGE,
              }
            : NO_BOUNDS
        )
      );
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (board.current) ro.observe(board.current);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  return (
    <section id="reviews" className="relative overflow-hidden bg-cream px-4 pb-24 pt-20 text-ink md:px-8 md:pb-36 md:pt-28">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <h2 className="font-display text-[clamp(2.2rem,6vw,5.5rem)] uppercase leading-[0.92]">
          Fans of
          <br />
          the <span className="hl">fizz.</span>
        </h2>
        <p className="meta max-w-[22ch]">
          <span className="hidden md:inline">Drag the stickers around ↘</span>
          <span className="md:hidden">Swipe the stickers →</span>
        </p>
      </div>

      {/* desktop: draggable sticker board */}
      <div ref={board} className="relative hidden h-[700px] md:block" data-cursor="DRAG →">
        {REVIEWS.map((r, i) => (
          <motion.div
            key={r.name}
            ref={(el) => {
              cards.current[i] = el;
            }}
            drag
            dragConstraints={bounds[i] ?? NO_BOUNDS}
            dragElastic={0.02}
            dragMomentum={false}
            initial={{ rotate: POS[i].r }}
            whileHover={{ scale: 1.03, rotate: 0 }}
            whileDrag={{ scale: 1.07, rotate: POS[i].r * 1.6 }}
            onPointerDown={(e) => ((e.currentTarget as HTMLElement).style.zIndex = String(++z.current))}
            className="absolute h-[250px] w-[min(290px,22vw)] cursor-grab active:cursor-grabbing"
            style={{ left: `${POS[i].l}%`, top: `${POS[i].t}%`, zIndex: i }}
          >
            <ReviewCard r={r} i={i} />
          </motion.div>
        ))}
      </div>

      {/* mobile: snap row */}
      <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-6 md:hidden">
        {REVIEWS.map((r, i) => (
          <div key={r.name} className="h-[250px] w-[78vw] shrink-0 snap-center" style={{ transform: `rotate(${POS[i].r / 2}deg)` }}>
            <ReviewCard r={r} i={i} />
          </div>
        ))}
      </div>
    </section>
  );
}

export function Footer() {
  const navigate = useStore((s) => s.navigate);
  return (
    <footer className="grain relative overflow-hidden bg-flavor px-4 pb-32 pt-24 text-flavor-ink md:px-8 md:pb-10 md:pt-32">
      <Bubbles base={18} />
      <div className="relative">
        <p className="meta mb-6">Cold. Crisp. Colorful.</p>
        <h2 className="font-display text-[clamp(3rem,12vw,12rem)] uppercase leading-[0.86]">
          Crack a
          <br />
          <span className="outline-text">color.</span>
        </h2>

        <div className="mt-14 grid gap-10 md:grid-cols-[1fr_auto_1fr] md:items-start">
          <nav aria-label="Footer">
            <ul className="flex flex-col gap-1 font-display text-2xl uppercase">
              {NAV.map((n, i) => (
                <li key={n.id}>
                  <a
                    href={`#${n.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(n.id);
                    }}
                    className="link-u"
                  >
                    0{i + 1} / {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <p className="meta mb-3">Switch the whole world</p>
            <FlavorSwitcher variant="pills" />
          </div>
          <div className="flex flex-wrap gap-3 md:justify-end">
            <SoundToggle tone="line" />
            <MotionToggle />
          </div>
        </div>

        <div className="mt-16 flex flex-wrap items-end justify-between gap-4 border-t border-current/40 pt-6">
          <p className="meta max-w-md">
            FIZZLAB is a fictional brand and this is a design &amp; dev demo. Checkout is a mock — no payment or personal data is processed. Cart is saved in your browser only.
          </p>
          <p className="meta">© 2026 FIZZLAB · Not your grandma’s soda.</p>
        </div>
        {/* "FIZZLAB" needs 5.21× its font size in width — size it from the box, not from vw alone */}
        <div aria-hidden="true" className="pointer-events-none -mb-4 mt-8 select-none overflow-hidden whitespace-nowrap text-center font-display text-[length:calc((100vw_-_2rem)/5.45)] leading-[0.8] outline-text-thin opacity-60 md:text-[length:calc((100vw_-_4rem)/5.45)]">
          FIZZLAB
        </div>
      </div>
    </footer>
  );
}
