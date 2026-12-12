import { useRef } from "react";
import { BUILD_PRICES, FLAVORS, FLAVOR_MAP, PACKS, type FlavorId, type Pack } from "../data";
import { emptyMix, useStore } from "../store";
import { flyToCart, rp, scrollToId } from "../lib/utils";
import { AddButton, MaskLines, SectionLabel, Stepper } from "./ui";
import Bubbles from "./Bubbles";
import CanSVG from "./CanSVG";

function PackCard({ pack, index }: { pack: Pack; index: number }) {
  const flavorId = useStore((s) => s.flavorId);
  const addCan = useStore((s) => s.addCan);
  const addItem = useStore((s) => s.addItem);
  const setSize = useStore((s) => s.setSize);
  const reduce = useStore((s) => s.reduceMotion);
  const card = useRef<HTMLDivElement>(null);

  const cans: FlavorId[] =
    pack.id === "single"
      ? [flavorId]
      : pack.id === "six"
        ? [flavorId, flavorId, flavorId]
        : FLAVORS.map((f) => f.id);
  const mid = (cans.length - 1) / 2;

  const onMove = (e: React.PointerEvent) => {
    if (reduce || !card.current) return;
    const r = card.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    card.current.style.transform = `perspective(1000px) rotateY(${px * 10}deg) rotateX(${-py * 8}deg) translateY(-6px)`;
  };
  const onLeave = () => {
    if (card.current) card.current.style.transform = "";
  };

  const add = (el: HTMLElement) => {
    if (pack.id === "single") {
      addCan(flavorId, 1);
      flyToCart(el, flavorId);
    } else if (pack.id === "twelve") {
      addItem({ key: "pack-12-mixed", kind: "pack", name: "12-Pack Mixed", detail: "12 cans · 3× each flavor", unit: pack.price, mix: { orange: 3, blueberry: 3, lime: 3, guava: 3 } });
      flyToCart(el, ["orange", "blueberry", "lime"]);
    } else if (pack.id === "club") {
      addItem({ key: "club-12", kind: "club", name: "Fizz Club", detail: "12 cans · monthly, skip anytime", unit: pack.price, mix: { orange: 3, blueberry: 3, lime: 3, guava: 3 } });
      flyToCart(el, ["guava", "lime", "blueberry"]);
    }
  };

  return (
    <li className="h-full">
      <div ref={card} onPointerMove={onMove} onPointerLeave={onLeave} className="group h-full transition-transform duration-200 ease-out" style={{ transformStyle: "preserve-3d" }}>
        <article className="relative flex h-full flex-col overflow-hidden rounded-[2rem] border-2 border-ink bg-cream p-6 text-ink shadow-[0_8px_0_#141414]">
          {pack.badge && (
            <span className="absolute right-4 top-4 z-10 rotate-6 rounded-full border-2 border-ink bg-flavor px-3 py-1.5 font-mono text-[0.65rem] font-bold uppercase tracking-wider text-flavor-ink">
              {pack.badge}
            </span>
          )}
          <p className="meta">0{index + 1} / Pack</p>
          <div className="pack-cans relative my-4 h-52 w-full" data-cursor="POP" aria-hidden="true">
            {cans.map((id, i) => (
              <div
                key={i}
                className="pack-can"
                style={{ ["--i" as string]: i, ["--mid" as string]: mid, zIndex: 10 - Math.abs(i - mid) }}
              >
                <CanSVG flavor={id} className={`w-auto ${pack.id === "single" ? "h-48" : "h-44"}`} />
              </div>
            ))}
            {pack.id === "club" && (
              <span className="absolute -left-1 bottom-2 flex h-14 w-14 animate-[spin-slow_10s_linear_infinite] items-center justify-center rounded-full border-2 border-ink bg-ink font-mono text-[0.6rem] font-bold uppercase leading-tight text-cream">
                ↻ monthly
              </span>
            )}
          </div>
          <h3 className="font-display text-3xl uppercase leading-[0.95]">
            {pack.lines[0]}
            <br />
            {pack.lines[1]}
          </h3>
          <p className="meta mt-2 opacity-70">{pack.contents}</p>
          <div className="mt-auto pt-5">
            <p className="mb-4 flex items-baseline gap-2">
              <span className="font-display text-2xl">{rp(pack.price)}</span>
              {pack.id === "club" && <span className="meta">/ mo</span>}
              {pack.was && <s className="meta opacity-60">{rp(pack.was)}</s>}
            </p>
            {pack.id === "six" ? (
              <button
                type="button"
                className="btn btn-flavor group w-full"
                data-cursor="POP"
                onClick={() => {
                  setSize(6);
                  scrollToId("build");
                }}
              >
                Build it <span aria-hidden="true">↓</span>
              </button>
            ) : (
              <AddButton className="btn-flavor w-full" label={pack.id === "club" ? "Join the club" : "Add to cart"} onAdd={add} />
            )}
          </div>
        </article>
      </div>
    </li>
  );
}

function MiniCan({ id, pop }: { id: FlavorId; pop?: boolean }) {
  const f = FLAVOR_MAP[id];
  return (
    <span
      className="relative block h-14 w-8 rounded-[6px] border-2 border-ink md:h-[4.5rem] md:w-10"
      style={{ background: f.bg, animation: pop ? "slot-pop 0.45s cubic-bezier(.3,1.6,.5,1)" : undefined }}
    >
      <span className="absolute inset-x-0 -top-[5px] mx-auto block h-[5px] w-[70%] rounded-t-[4px] border-2 border-b-0 border-ink bg-[#d9dce0]" />
      <span className="absolute bottom-1 left-1 top-1 w-1.5 rounded-full bg-white/40" />
      <span className="absolute inset-x-0 top-1/2 mx-auto block h-3 w-3 -translate-y-1/2 rounded-full border-2" style={{ borderColor: f.ink }} />
    </span>
  );
}

function Builder() {
  const size = useStore((s) => s.size);
  const mix = useStore((s) => s.mix);
  const subscribe = useStore((s) => s.subscribe);
  const setSize = useStore((s) => s.setSize);
  const incMix = useStore((s) => s.incMix);
  const decMix = useStore((s) => s.decMix);
  const surprise = useStore((s) => s.surprise);
  const resetMix = useStore((s) => s.resetMix);
  const setSubscribe = useStore((s) => s.setSubscribe);
  const addBuilt = useStore((s) => s.addBuiltPack);

  const filled = FLAVORS.flatMap((f) => Array(mix[f.id]).fill(f.id)) as FlavorId[];
  const total = filled.length;
  const full = total === size;
  const price = subscribe ? BUILD_PRICES[size].subscribe : BUILD_PRICES[size].oneTime;
  const regular = BUILD_PRICES[size].oneTime;
  const left = size - total;

  return (
    <div id="build" className="relative mt-20 scroll-mt-20 rounded-[2.5rem] border-2 border-ink bg-cream p-5 text-ink shadow-[0_10px_0_#141414] md:mt-28 md:p-10">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <SectionLabel n="05b" className="mb-3">
            Build your pack
          </SectionLabel>
          <h3 className="font-display text-[clamp(2rem,5.5vw,4.5rem)] uppercase leading-[0.92]">
            Your mix.
            <br />
            <span className="outline-text-thin">Your rules.</span>
          </h3>
        </div>
        <fieldset>
          <legend className="meta mb-2">1. Choose pack size</legend>
          <div className="flex gap-2" role="radiogroup" aria-label="Pack size">
            {([6, 12] as const).map((n) => (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={size === n}
                onClick={() => setSize(n)}
                className={`flex h-16 w-24 flex-col items-center justify-center rounded-2xl border-2 border-ink font-display text-2xl transition-all hover:-translate-y-0.5 ${
                  size === n ? "bg-ink text-cream shadow-[0_5px_0_var(--f-bg)]" : "bg-white/60"
                }`}
              >
                {n}
                <span className="meta !text-[0.6rem]">cans</span>
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      {/* slots */}
      <div className="mt-8 rounded-[1.8rem] border-2 border-dashed border-ink/50 bg-white/40 p-4 md:p-6">
        <div className="mb-4 flex items-center justify-between">
          <p className="meta">2. Fill the slots</p>
          <p className="font-display text-2xl" aria-live="polite">
            {total} <span className="opacity-40">/ {size}</span>
          </p>
        </div>
        <div className="flex flex-wrap items-end gap-2.5 md:gap-3" role="img" aria-label={`${total} of ${size} slots filled`}>
          {Array.from({ length: size }).map((_, i) =>
            filled[i] ? (
              <MiniCan key={`${i}-${filled[i]}`} id={filled[i]} pop />
            ) : (
              <span key={i} className="block h-14 w-8 rounded-[6px] border-2 border-dashed border-ink/40 md:h-[4.5rem] md:w-10" />
            )
          )}
        </div>
      </div>

      {/* steppers */}
      <p className="meta mb-3 mt-8">3. Pick your flavors</p>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {FLAVORS.map((f) => (
          <div key={f.id} className="flex flex-col justify-between gap-4 rounded-[1.6rem] border-2 border-ink p-4 md:p-5" style={{ background: f.bg, color: f.ink }}>
            <div>
              <p className="meta opacity-80">{f.index}</p>
              <p className="font-display text-lg uppercase leading-tight md:text-xl">{f.name}</p>
            </div>
            <Stepper value={mix[f.id]} min={0} max={size} onChange={(n) => (n > mix[f.id] ? incMix(f.id) : decMix(f.id))} label={f.name} disableInc={full} />
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button type="button" className="btn btn-flavor" data-cursor="POP" onClick={surprise}>
          🎲 Surprise me
        </button>
        <button type="button" className="btn btn-cream" onClick={resetMix} disabled={total === 0}>
          Clear
        </button>
        <button
          type="button"
          role="switch"
          aria-checked={subscribe}
          onClick={() => setSubscribe(!subscribe)}
          className="ml-auto flex items-center gap-3 rounded-full border-2 border-ink bg-white/60 py-2 pl-4 pr-2 font-mono text-[0.72rem] font-bold uppercase tracking-wider"
        >
          Subscribe &amp; save 10%
          <span className={`relative flex h-8 w-14 items-center rounded-full border-2 border-ink transition-colors ${subscribe ? "bg-flavor" : "bg-cream"}`}>
            <span className={`absolute h-5 w-5 rounded-full bg-ink transition-all ${subscribe ? "left-8" : "left-1"}`} />
          </span>
          <span className="sr-only">{subscribe ? "On" : "Off"}</span>
        </button>
      </div>

      {/* total */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-5 border-t-2 border-ink pt-6">
        <div>
          <p className="meta">Total{subscribe ? " · every month, skip anytime" : ""}</p>
          <p className="flex items-baseline gap-3 font-display text-4xl md:text-6xl" aria-live="polite">
            {rp(price)}
            {subscribe && <s className="meta opacity-60">{rp(regular)}</s>}
          </p>
        </div>
        <div className="flex flex-col items-start gap-2 md:items-end">
          <AddButton
            className="btn-flavor !px-8 !py-5 !text-sm"
            label={subscribe ? "Add subscription to cart" : "Add pack to cart"}
            disabled={!full}
            onAdd={(el) => {
              const ids = filled.slice();
              if (addBuilt()) flyToCart(el, ids.filter((x, i) => ids.indexOf(x) === i));
            }}
          />
          <p className="meta" aria-live="polite">
            {full ? "✓ Pack is full — add it!" : `Pick ${left} more can${left === 1 ? "" : "s"} to unlock`}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function Packs() {
  return (
    <section id="packs" className="grain relative overflow-hidden bg-flavor px-4 py-24 text-flavor-ink md:px-8 md:py-36">
      <Bubbles base={22} />
      <div className="grid-lines pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
      <div className="relative">
        <SectionLabel n="05" className="mb-6">
          Packs / Shop
        </SectionLabel>
        <h2 className="font-display text-[clamp(2.8rem,11vw,11rem)] uppercase leading-[0.88]">
          <MaskLines lines={["Stock the", <span key="b" className="outline-text">fridge.</span>]} step={140} />
        </h2>
        <p className="mt-6 max-w-md text-lg font-medium">Singles, six-packs, a mixed dozen, or a monthly Fizz Club. Free shipping over Rp 200.000.</p>

        <ul className="mt-14 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {PACKS.map((p, i) => (
            <PackCard key={p.id} pack={p} index={i} />
          ))}
        </ul>

        <Builder />
      </div>
    </section>
  );
}

export { emptyMix };
