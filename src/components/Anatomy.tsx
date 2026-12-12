import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ANATOMY, FLAVOR_MAP } from "../data";
import { useStore } from "../store";
import { Fruit } from "./CanSVG";
import { MaskLines, SectionLabel } from "./ui";

const PINS: Record<string, [number, number]> = {
  juice: [95, 215],
  fizz: [385, 190],
  acid: [85, 440],
  sweet: [395, 445],
  botanical: [240, 62],
  can: [240, 598],
};

// how each part moves when its hotspot is active
const MOVE: Record<string, string> = {
  juice: "translate(-34px, -14px) scale(1.25) rotate(-8deg)",
  fizz: "translate(24px, -34px) scale(1.3)",
  acid: "translate(-30px, 10px) scale(1.3) rotate(8deg)",
  sweet: "translate(30px, 8px) scale(1.3) rotate(-6deg)",
  botanical: "translate(0, -26px) scale(1.25) rotate(4deg)",
  can: "",
};

export default function Anatomy() {
  const [active, setActive] = useState("fizz");
  const flavorId = useStore((s) => s.flavorId);
  const f = FLAVOR_MAP[flavorId];
  const info = ANATOMY.find((a) => a.id === active)!;
  const idx = ANATOMY.findIndex((a) => a.id === active);
  const name = f.name.toUpperCase();
  const pillW = Math.min(130, name.length * 9 + 16);

  const part = (id: string) => ({
    style: {
      transform: active === id ? MOVE[id] : "none",
      opacity: active === id ? 1 : 0.55,
      transition: "transform 0.6s cubic-bezier(.3,1.4,.5,1), opacity 0.4s",
      transformBox: "fill-box" as const,
      transformOrigin: "center",
    },
  });

  return (
    <section id="anatomy" className="relative overflow-hidden bg-cream px-4 py-24 text-ink md:px-8 md:py-36">
      <div className="grid-lines pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
      <div className="relative">
        <SectionLabel n="04" className="mb-6">
          Inside the can
        </SectionLabel>
        <h2 className="font-display text-[clamp(2.6rem,9vw,8.5rem)] uppercase leading-[0.9]">
          <MaskLines lines={["Six things,", <span key="b" className="outline-text">one sip.</span>]} />
        </h2>

        <div className="mt-12 grid items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
          {/* diagram */}
          <div className="relative mx-auto w-full max-w-[460px]">
            <svg viewBox="0 0 480 640" className="h-auto w-full overflow-visible" role="img" aria-label={`Exploded view of a ${f.name} can showing juice, fizz, acid, sweetness, botanicals and the aluminium can`}>
              <defs>
                <linearGradient id="an-al" x1="0" x2="1">
                  <stop offset="0" stopColor="#9da3aa" />
                  <stop offset="0.3" stopColor="#f2f4f6" />
                  <stop offset="0.65" stopColor="#c6cbd1" />
                  <stop offset="1" stopColor="#80868d" />
                </linearGradient>
                <linearGradient id="an-sh" x1="0" x2="1">
                  <stop offset="0" stopColor="#000" stopOpacity="0.25" />
                  <stop offset="0.25" stopColor="#fff" stopOpacity="0.45" />
                  <stop offset="0.4" stopColor="#fff" stopOpacity="0" />
                  <stop offset="1" stopColor="#000" stopOpacity="0.3" />
                </linearGradient>
              </defs>

              {/* dashed connectors */}
              <g stroke="#141414" strokeWidth="2" strokeDasharray="4 7" fill="none" opacity="0.5">
                <path d="M150 215 L172 250" />
                <path d="M335 195 L310 240" />
                <path d="M130 440 L172 420" />
                <path d="M350 440 L310 420" />
                <path d="M240 100 L240 108" />
              </g>

              {/* botanical */}
              <g {...part("botanical")}>
                <path d="M240 96 C238 70 236 52 242 30" stroke="#141414" strokeWidth="4" fill="none" strokeLinecap="round" />
                {[
                  [-1, 0],
                  [1, 8],
                  [-1, 24],
                  [1, 34],
                ].map(([d, y], i) => (
                  <path key={i} d={`M${240 + d * 2} ${80 - y} q${d * 36} -22 ${d * 46} -4 q${-d * 14} 26 ${-d * 46} 4z`} fill="var(--f-bg)" stroke="#141414" strokeWidth="3" strokeLinejoin="round" />
                ))}
              </g>

              {/* can top */}
              <g style={{ transform: active === "can" ? "translateY(-30px)" : "none", transition: "transform 0.6s cubic-bezier(.3,1.4,.5,1)" }}>
                <rect x="198" y="94" width="84" height="16" rx="8" fill="url(#an-al)" stroke="#141414" strokeWidth="4" />
                <path d="M170 152 Q172 122 202 110 L278 110 Q308 122 310 152Z" fill="url(#an-al)" stroke="#141414" strokeWidth="4" strokeLinejoin="round" />
              </g>
              {/* body */}
              <g>
                <rect x="170" y="152" width="140" height="380" rx="6" fill="var(--f-bg)" stroke="#141414" strokeWidth="4" />
                <g fill="var(--f-ink)" style={{ opacity: 1 }}>
                  <rect x="170" y="152" width="140" height="18" />
                  <rect x="170" y="504" width="140" height="28" />
                  <text x="240" y="192" textAnchor="middle" fontFamily="Space Mono, monospace" fontSize="11" letterSpacing="2" textLength="124" lengthAdjust="spacingAndGlyphs">SMALL-BATCH SODA</text>
                  <text x="240" y="268" textAnchor="middle" fontFamily="Unbounded, sans-serif" fontWeight="900" fontSize="54" textLength="112" lengthAdjust="spacingAndGlyphs">FIZZ</text>
                  <text x="240" y="326" textAnchor="middle" fontFamily="Unbounded, sans-serif" fontWeight="900" fontSize="54" textLength="86" lengthAdjust="spacingAndGlyphs">LAB</text>
                  <g transform="translate(240 372)">
                    <Fruit type={f.fruit} bg="var(--f-bg)" ink="#141414" r={26} />
                  </g>
                  <rect x={240 - pillW / 2} y="402" width={pillW} height="38" rx="19" />
                  <text x="240" y="422" textAnchor="middle" dominantBaseline="middle" fontFamily="Unbounded, sans-serif" fontWeight="800" fontSize="17" fill="var(--f-bg)" textLength={Math.min(pillW - 14, name.length * 10)} lengthAdjust="spacingAndGlyphs">{name}</text>
                  <text x="240" y="470" textAnchor="middle" fontFamily="Space Mono, monospace" fontSize="11" letterSpacing="2" textLength="92" lengthAdjust="spacingAndGlyphs">330ML · {f.kcal}KCAL</text>
                </g>
                <rect x="170" y="152" width="140" height="380" rx="6" fill="url(#an-sh)" />
              </g>
              {/* can bottom */}
              <g style={{ transform: active === "can" ? "translateY(30px)" : "none", transition: "transform 0.6s cubic-bezier(.3,1.4,.5,1)" }}>
                <path d="M170 530 L310 530 Q306 560 288 568 L192 568 Q174 560 170 530Z" fill="url(#an-al)" stroke="#141414" strokeWidth="4" strokeLinejoin="round" />
              </g>

              {/* juice: fruit */}
              <g {...part("juice")}>
                <g transform="translate(95 215)">
                  <circle r="62" fill="var(--f-soft)" stroke="#141414" strokeWidth="4" />
                  <g transform="scale(2.2)">
                    <Fruit type={f.fruit} bg="var(--f-bg)" ink="#141414" r={17} />
                  </g>
                </g>
              </g>

              {/* fizz: bubbles */}
              <g {...part("fizz")}>
                {[
                  [385, 190, 30],
                  [350, 150, 17],
                  [420, 140, 13],
                  [405, 235, 10],
                  [340, 225, 8],
                ].map(([x, y, r], i) => (
                  <g key={i}>
                    <circle cx={x} cy={y} r={r} fill="#fff" fillOpacity="0.55" stroke="#141414" strokeWidth="3.5" />
                    <circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.2} fill="#141414" />
                  </g>
                ))}
              </g>

              {/* acid: droplet */}
              <g {...part("acid")}>
                <path d="M85 380 C60 420 48 440 48 462 a37 37 0 0 0 74 0 C122 440 110 420 85 380Z" fill="var(--f-bg)" stroke="#141414" strokeWidth="4" strokeLinejoin="round" />
                <path d="M68 462 a17 17 0 0 0 17 17" stroke="#141414" strokeWidth="4" fill="none" strokeLinecap="round" />
              </g>

              {/* sweetness: sugar cubes */}
              <g {...part("sweet")}>
                {[
                  [380, 420, 0],
                  [410, 462, 12],
                ].map(([x, y, r], i) => (
                  <g key={i} transform={`rotate(${r} ${x} ${y})`}>
                    <rect x={x - 28} y={y - 28} width="56" height="56" rx="8" fill="#fff" stroke="#141414" strokeWidth="4" />
                    <path d={`M${x - 28} ${y - 10} L${x - 10} ${y - 28}`} stroke="#141414" strokeWidth="3" />
                    <circle cx={x + 8} cy={y + 8} r="3" fill="#141414" opacity="0.5" />
                    <circle cx={x - 6} cy={y + 14} r="2.5" fill="#141414" opacity="0.5" />
                  </g>
                ))}
              </g>
            </svg>

            {/* hotspots */}
            {ANATOMY.map((a, i) => {
              const [x, y] = PINS[a.id];
              const on = a.id === active;
              return (
                <button
                  key={a.id}
                  type="button"
                  aria-label={`${a.title}: ${a.line1}`}
                  aria-pressed={on}
                  data-cursor="OPEN"
                  onMouseEnter={() => setActive(a.id)}
                  onFocus={() => setActive(a.id)}
                  onClick={() => setActive(a.id)}
                  className={`absolute flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-ink font-mono text-xs font-bold transition-all duration-300 hover:scale-125 ${
                    on ? "scale-125 bg-ink text-cream" : "bg-cream text-ink"
                  }`}
                  style={{ left: `${(x / 480) * 100}%`, top: `${(y / 640) * 100}%` }}
                >
                  {on && <span aria-hidden="true" className="absolute inset-0 -z-10 animate-ping rounded-full bg-ink/40" />}
                  {i + 1}
                </button>
              );
            })}
          </div>

          {/* info */}
          <div>
            <div className="rounded-[2rem] border-2 border-ink bg-flavor p-6 text-flavor-ink shadow-[0_8px_0_#141414] md:p-8" aria-live="polite">
              <AnimatePresence mode="wait">
                <motion.div key={active} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.25 }}>
                  <p className="meta mb-2">
                    0{idx + 1} / 06
                  </p>
                  <h3 className="font-display text-5xl uppercase leading-none md:text-7xl">{info.title}</h3>
                  <p className="mt-5 font-mono text-sm font-bold uppercase tracking-wider">{info.line1}</p>
                  <p className="font-mono text-sm font-bold uppercase tracking-wider">{info.line2}</p>
                  <p className="mt-4 max-w-md text-base font-medium leading-relaxed">{info.note}</p>
                </motion.div>
              </AnimatePresence>
            </div>
            <ul className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {ANATOMY.map((a, i) => (
                <li key={a.id}>
                  <button
                    type="button"
                    onClick={() => setActive(a.id)}
                    onMouseEnter={() => setActive(a.id)}
                    aria-pressed={a.id === active}
                    className={`w-full rounded-full border-2 border-ink px-4 py-2.5 text-left font-mono text-xs font-bold uppercase tracking-wider transition-all hover:-translate-y-0.5 ${
                      a.id === active ? "bg-ink text-cream" : "bg-white/50"
                    }`}
                  >
                    0{i + 1} {a.title}
                  </button>
                </li>
              ))}
            </ul>
            <p className="meta mt-4 opacity-70">Hover or tap a hotspot to open the layer.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
