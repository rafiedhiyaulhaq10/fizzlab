import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FLAVORS, type FlavorId } from "../data";
import { useStore } from "../store";
import { originOf, switchFlavor, useInView } from "../lib/utils";

/* ---------- Add to cart button ---------- */
export function AddButton({
  onAdd,
  label = "Add to cart",
  className = "btn-ink",
  disabled,
  addedLabel = "Added",
}: {
  onAdd: (el: HTMLElement) => void;
  label?: string;
  className?: string;
  disabled?: boolean;
  addedLabel?: string;
}) {
  const [added, setAdded] = useState(false);
  const t = useRef<number>(0);
  useEffect(() => () => clearTimeout(t.current), []);
  return (
    <button
      type="button"
      disabled={disabled}
      data-cursor="POP"
      className={`btn group ${className} ${added ? "btn-pop" : ""}`}
      onClick={(e) => {
        onAdd(e.currentTarget);
        setAdded(true);
        clearTimeout(t.current);
        t.current = window.setTimeout(() => setAdded(false), 1500);
      }}
    >
      {added ? (
        <span key="a">{addedLabel} ✓</span>
      ) : (
        <span key="b">
          {label}{" "}
          <span aria-hidden="true">
            +<span className="hidden group-hover:inline">+</span>
          </span>
        </span>
      )}
    </button>
  );
}

/* ---------- Rolling number ---------- */
export function RollingNumber({ value }: { value: number }) {
  const prev = useRef(value);
  const dir = value >= prev.current ? 1 : -1;
  useEffect(() => {
    prev.current = value;
  }, [value]);
  return (
    <span className="relative inline-flex h-[1.3em] min-w-[1.6ch] items-center justify-center overflow-hidden tabular-nums">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={{ y: dir * 18, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -dir * 18, opacity: 0 }}
          transition={{ type: "spring", stiffness: 500, damping: 32 }}
          className="inline-block"
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function Stepper({
  value,
  onChange,
  min = 0,
  max = 99,
  label,
  className = "",
  disableInc,
}: {
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
  label: string;
  className?: string;
  disableInc?: boolean;
}) {
  const b =
    "flex h-9 w-9 items-center justify-center rounded-full border-2 border-current text-lg font-bold leading-none transition-transform hover:scale-110 active:scale-90 disabled:opacity-30 disabled:hover:scale-100";
  return (
    <div className={`inline-flex items-center gap-1 font-mono text-sm font-bold ${className}`} role="group" aria-label={label}>
      <button type="button" className={b} aria-label={`Decrease ${label}`} disabled={value <= min} onClick={() => onChange(value - 1)}>
        −
      </button>
      <span className="w-8 text-center text-base" aria-live="polite">
        <RollingNumber value={value} />
      </span>
      <button type="button" className={b} aria-label={`Increase ${label}`} disabled={value >= max || disableInc} onClick={() => onChange(value + 1)}>
        +
      </button>
    </div>
  );
}

/* ---------- Flavor switcher ---------- */
export function FlavorSwitcher({
  variant = "pills",
  className = "",
  ring = "var(--f-ink)",
}: {
  variant?: "pills" | "dots" | "menu";
  className?: string;
  ring?: string;
}) {
  const active = useStore((s) => s.flavorId);
  return (
    <div className={`flex items-center ${variant === "dots" ? "gap-3" : "flex-wrap gap-2"} ${className}`} role="group" aria-label="Choose a flavor">
      {FLAVORS.map((f) => {
        const on = f.id === active;
        const click = (e: React.MouseEvent) => switchFlavor(f.id, originOf(e));
        if (variant === "dots") {
          return (
            <button
              key={f.id}
              type="button"
              aria-pressed={on}
              aria-label={f.name}
              onClick={click}
              className="relative h-9 w-9 rounded-full border-2 transition-transform duration-300 hover:scale-110"
              style={{
                background: f.bg,
                borderColor: "#141414",
                transform: on ? "scale(1.18)" : undefined,
                boxShadow: on ? `0 0 0 3px #f4eee4, 0 0 0 5px #141414` : undefined,
              }}
            />
          );
        }
        const big = variant === "menu";
        return (
          <button
            key={f.id}
            type="button"
            aria-pressed={on}
            data-cursor="SIP"
            onClick={click}
            className={`group flex items-center gap-2 rounded-full border-2 font-mono font-bold uppercase tracking-wider transition-all duration-300 ${
              big ? "px-4 py-2.5 text-xs" : "px-3 py-2 text-[0.68rem]"
            }`}
            style={{
              borderColor: ring,
              color: on ? "#141414" : ring,
              background: on ? "#f4eee4" : "transparent",
              transform: on ? "scale(1.06)" : undefined,
              boxShadow: on ? `0 4px 0 ${ring}` : undefined,
            }}
          >
            <span
              aria-hidden="true"
              className="block h-4 w-4 rounded-full border-2 border-[#141414] transition-transform group-hover:scale-125"
              style={{ background: f.bg, boxShadow: on ? "0 0 0 2px #f4eee4, 0 0 0 4px #141414" : undefined }}
            />
            {f.short}
            {on && <span aria-hidden="true">✓</span>}
          </button>
        );
      })}
    </div>
  );
}

/* ---------- word / mask reveal ---------- */
export function MaskLines({
  lines,
  className = "",
  step = 90,
  active,
}: {
  lines: ReactNode[];
  className?: string;
  step?: number;
  active?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref);
  const on = active ?? inView;
  return (
    <span ref={ref} data-in={on} className={`block ${className}`}>
      {lines.map((l, i) => (
        <span key={i} className="mask-line">
          <span className="mask-inner" style={{ ["--d" as string]: `${i * step}ms` }}>
            {l}
          </span>
        </span>
      ))}
    </span>
  );
}

export function SectionLabel({ n, children, className = "" }: { n: string; children: ReactNode; className?: string }) {
  return (
    <div className={`meta flex items-center gap-3 ${className}`}>
      <span>{n}</span>
      <span className="h-px w-10 bg-current opacity-70" />
      <span>{children}</span>
    </div>
  );
}

export function FlavorDot({ id, size = 14 }: { id: FlavorId; size?: number }) {
  const f = FLAVORS.find((x) => x.id === id)!;
  return <span aria-hidden="true" className="inline-block rounded-full border-2 border-[#141414]" style={{ width: size, height: size, background: f.bg }} />;
}

/** circular rotating sticker */
export function Sticker({
  text,
  className = "",
  center,
  bg = "var(--cream)",
  fg = "var(--ink)",
}: {
  text: string;
  className?: string;
  center?: ReactNode;
  bg?: string;
  fg?: string;
}) {
  const id = useId().replace(/:/g, "");
  return (
    <div className={`aspect-square ${className}`} aria-hidden="true">
      <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full" style={{ animation: "spin-slow 18s linear infinite" }}>
        <defs>
          <path id={`c-${id}`} d="M100,100 m-76,0 a76,76 0 1,1 152,0 a76,76 0 1,1 -152,0" />
        </defs>
        <circle cx="100" cy="100" r="98" fill={bg} stroke={fg} strokeWidth="2" />
        <text fontFamily="Space Mono, monospace" fontWeight="700" fontSize="15" letterSpacing="3.2" fill={fg}>
          <textPath href={`#c-${id}`}>{text}</textPath>
        </text>
      </svg>
      <div className="absolute inset-0 flex items-center justify-center font-display text-2xl" style={{ color: fg }}>
        {center ?? "✺"}
      </div>
    </div>
  );
}
