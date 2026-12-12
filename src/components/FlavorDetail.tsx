import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FLAVORS, FLAVOR_MAP } from "../data";
import { useStore } from "../store";
import { flyToCart, originOf, rp, switchFlavor } from "../lib/utils";
import { AddButton, SectionLabel, Stepper } from "./ui";
import CanStage from "./CanStage";

export default function FlavorDetail() {
  const flavorId = useStore((s) => s.flavorId);
  const addCan = useStore((s) => s.addCan);
  const f = FLAVOR_MAP[flavorId];
  const [qty, setQty] = useState(1);

  return (
    <section id="detail" className="relative overflow-clip bg-cream px-4 py-24 text-ink md:px-8 md:py-36">
      <SectionLabel n="02" className="mb-10">
        Find my flavor
      </SectionLabel>
      <h2 className="sr-only">Flavor detail</h2>
      <div className="grid gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-14">
        <ul className="flex flex-col gap-2 md:gap-3" aria-label="Choose flavor">
          {FLAVORS.map((fl) => {
            const on = fl.id === flavorId;
            return (
              <li key={fl.id}>
                <button
                  type="button"
                  aria-pressed={on}
                  data-cursor="SIP"
                  onClick={(e) => switchFlavor(fl.id, originOf(e))}
                  className={`group relative flex w-full items-start gap-4 rounded-[1.6rem] border-2 border-ink px-5 py-3 text-left transition-all duration-300 md:px-7 md:py-4 ${
                    on ? "bg-flavor text-flavor-ink translate-x-3 shadow-[0_8px_0_#141414]" : "hover:translate-x-2 hover:bg-white/60"
                  }`}
                >
                  <span className="meta pt-2 md:pt-3">{fl.index}</span>
                  <span className={`font-display text-[clamp(2rem,5.6vw,5.2rem)] uppercase leading-[0.92] ${on ? "" : "outline-text-thin hover-fill"}`}>
                    {fl.lines[0]}
                    <br />
                    {fl.lines[1]}
                  </span>
                  <span aria-hidden="true" className="ml-auto self-center font-display text-3xl opacity-0 transition-opacity group-hover:opacity-100 md:text-5xl" style={{ opacity: on ? 1 : undefined }}>
                    {on ? "●" : "→"}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <article className="grain relative h-fit overflow-hidden rounded-[2rem] border-2 border-ink bg-flavor text-flavor-ink lg:sticky lg:top-24" aria-live="polite">
          <div className="grid-lines pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
          <div className="relative flex items-start justify-between px-6 pt-6 md:px-8 md:pt-8">
            <p className="meta">
              {f.index} / 04 · 330 ml · {f.kcal} kcal
            </p>
            <p className="meta">Drag to spin ↻</p>
          </div>
          <AnimatePresence mode="wait">
            <motion.h3
              key={f.id}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.3 }}
              className="relative px-6 pt-3 font-display text-[clamp(2rem,4.6vw,4.2rem)] uppercase leading-[0.95] md:px-8"
            >
              {f.name}
            </motion.h3>
          </AnimatePresence>

          <CanStage mode="element" className="relative z-10 mx-auto -my-2 h-[46svh] min-h-[320px] w-full max-w-[460px] md:h-[52svh]" />

          <div className="relative px-6 pb-6 md:px-8 md:pb-8">
            <AnimatePresence mode="wait">
              <motion.div key={f.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
                <dl className="font-mono text-xs uppercase tracking-wider">
                  {[
                    ["Notes", f.notes.join(" / ")],
                    ["Best with", f.bestWith],
                    ["Serve", f.serve],
                    ["Size", "330 ml"],
                  ].map(([k, v]) => (
                    <div key={k} className="grid grid-cols-[6.5rem_1fr] gap-3 border-t border-current/30 py-2.5">
                      <dt className="opacity-70">{k}</dt>
                      <dd className="font-bold">{v}</dd>
                    </div>
                  ))}
                </dl>
                <p className="mb-6 mt-4 max-w-prose text-base font-medium leading-relaxed">{f.description}</p>
              </motion.div>
            </AnimatePresence>
            <div className="flex flex-wrap items-center gap-4">
              <AddButton
                label={`Add ${qty > 1 ? qty + "×" : ""} · ${rp(f.price * qty)}`}
                onAdd={(el) => {
                  addCan(f.id, qty);
                  flyToCart(el, f.id);
                }}
              />
              <div className="flex items-center gap-3">
                <span className="meta">Qty</span>
                <Stepper value={qty} min={1} max={24} onChange={setQty} label={`${f.name} quantity`} />
              </div>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
