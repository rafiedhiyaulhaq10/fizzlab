import { useEffect, useRef, useState } from "react";
import { FLAVORS, FLAVOR_MAP, INGREDIENT_ORIGINS } from "../data";
import { useStore } from "../store";
import { originOf, switchFlavor, useCountUp, useInView } from "../lib/utils";
import { MaskLines, SectionLabel } from "./ui";

function Dots({ value, label, on }: { value: number; label: string; on: boolean }) {
  return (
    <div className="flex items-center gap-1.5" role="img" aria-label={`${label}: ${value} out of 5`}>
      {Array.from({ length: 5 }).map((_, i) => {
        const filled = on && i < value;
        return (
          <span
            key={i}
            className="h-5 w-5 rounded-full border-2 border-accent transition-all duration-500 md:h-6 md:w-6"
            style={{ background: filled ? "var(--f-accent)" : "transparent", transitionDelay: `${i * 70}ms`, transform: filled ? "scale(1)" : "scale(0.8)" }}
          />
        );
      })}
    </div>
  );
}

function Bar({ pct, on }: { pct: number; on: boolean }) {
  return (
    <div className="mt-4 h-4 overflow-hidden rounded-full border-2 border-accent" aria-hidden="true">
      <div className="bar-fill h-full rounded-full bg-accent" style={{ width: on ? `${pct}%` : "0%" }} />
    </div>
  );
}

function Card({ className = "", children, title, n }: { className?: string; children: React.ReactNode; title: string; n: string }) {
  return (
    <div className={`rounded-[1.6rem] border-2 border-cream/25 p-5 transition-colors hover:border-accent md:p-7 ${className}`}>
      <div className="meta mb-3 flex items-center justify-between text-cream/70">
        <span>{title}</span>
        <span>{n}</span>
      </div>
      {children}
    </div>
  );
}

export default function Ingredients() {
  const flavorId = useStore((s) => s.flavorId);
  const f = FLAVOR_MAP[flavorId];
  const ref = useRef<HTMLDivElement>(null);
  const on = useInView(ref, { margin: "0px 0px -15% 0px" });
  const [hover, setHover] = useState<string | null>(null);
  const juice = useCountUp(f.juice, on);
  const sugar = useCountUp(f.sugar, on);
  const kcal = useCountUp(f.kcal, on);

  useEffect(() => setHover(null), [flavorId]);

  return (
    <section id="ingredients" className="relative overflow-hidden bg-ink px-4 py-24 text-cream md:px-8 md:py-36">
      <div className="grid-lines pointer-events-none absolute inset-0 opacity-[0.12]" aria-hidden="true" />
      <div className="relative">
        <SectionLabel n="03" className="mb-6 text-cream/80">
          Ingredients / Spec sheet
        </SectionLabel>
        <h2 className="font-display text-[clamp(2.6rem,9vw,8.5rem)] uppercase leading-[0.9]">
          <MaskLines lines={["What’s in", <span key="b" className="text-accent">the can?</span>]} />
        </h2>

        <div className="mt-10 flex flex-wrap items-center gap-3" role="group" aria-label="Choose flavor for spec sheet">
          <span className="meta mr-2 text-cream/70">Flavor:</span>
          {FLAVORS.map((fl) => {
            const sel = fl.id === flavorId;
            return (
              <button
                key={fl.id}
                type="button"
                aria-pressed={sel}
                data-cursor="SIP"
                onClick={(e) => switchFlavor(fl.id, originOf(e))}
                className={`rounded-full border-2 px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-wider transition-all duration-300 hover:-translate-y-0.5 ${
                  sel ? "border-accent bg-accent text-ink" : "border-cream/50 text-cream hover:border-accent"
                }`}
              >
                {sel && "✓ "}
                {fl.short}
              </button>
            );
          })}
        </div>

        <div ref={ref} className="mt-8 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
          <Card title="Juice" n="01" className="col-span-2">
            <div className="flex items-baseline gap-2">
              <span className="font-display text-[clamp(4.5rem,12vw,10rem)] leading-none text-accent">{juice}</span>
              <span className="font-display text-3xl text-accent md:text-5xl">%</span>
              <span className="meta ml-auto max-w-[14ch] text-right text-cream/70">Real {f.short.toLowerCase()} juice</span>
            </div>
            <Bar pct={(f.juice / 20) * 100} on={on} />
          </Card>
          <Card title="Sugar" n="02" className="col-span-2">
            <div className="flex items-baseline gap-2">
              <span className="font-display text-[clamp(4.5rem,12vw,10rem)] leading-none text-accent">{sugar}</span>
              <span className="font-display text-3xl text-accent md:text-5xl">g</span>
              <span className="meta ml-auto max-w-[14ch] text-right text-cream/70">Cane sugar per can</span>
            </div>
            <Bar pct={(f.sugar / 10) * 100} on={on} />
          </Card>
          <Card title="Energy" n="03">
            <p className="font-display text-4xl text-accent md:text-5xl">
              {kcal}
              <span className="ml-1 text-base text-cream">kcal</span>
            </p>
          </Card>
          <Card title="Acidity" n="04">
            <Dots value={f.acidity} label="Acidity" on={on} />
            <p className="meta mt-3 text-cream/70">{f.acidity}/5</p>
          </Card>
          <Card title="Fizz level" n="05">
            <Dots value={f.fizz} label="Fizz level" on={on} />
            <p className="meta mt-3 text-cream/70">{f.fizz}/5</p>
          </Card>
          <Card title="Sweetness" n="06">
            <Dots value={f.sweetness} label="Sweetness" on={on} />
            <p className="meta mt-3 text-cream/70">{f.sweetness}/5</p>
          </Card>

          <Card title="Ingredients" n="07" className="col-span-2 lg:col-span-4">
            <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
              <div>
                <ul className="flex flex-wrap gap-2" aria-label={`${f.name} ingredients`}>
                  {f.ingredients.map((ing) => (
                    <li key={ing}>
                      <button
                        type="button"
                        onMouseEnter={() => setHover(ing)}
                        onFocus={() => setHover(ing)}
                        onClick={() => setHover(ing)}
                        aria-pressed={hover === ing}
                        className={`rounded-full border-2 px-4 py-2 text-sm font-medium transition-all hover:-translate-y-0.5 ${
                          hover === ing ? "border-accent bg-accent text-ink" : "border-cream/40 hover:border-accent"
                        }`}
                      >
                        {ing}
                      </button>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-sm leading-relaxed text-cream/75">
                  {f.ingredients.join(", ")}. Served at 330 ml, 100% recycled aluminium can.
                </p>
              </div>
              <div className="min-h-[5.5rem] rounded-2xl border-2 border-dashed border-cream/30 p-4" aria-live="polite">
                <p className="meta mb-1 text-accent">{hover ?? "Origin"}</p>
                <p className="text-sm leading-relaxed">{hover ? INGREDIENT_ORIGINS[hover.toLowerCase()] : "Hover or tap an ingredient to see where it comes from."}</p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}
