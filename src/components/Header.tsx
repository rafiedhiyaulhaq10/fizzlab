import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { NAV } from "../data";
import { cartCount, cartSubtotal, useStore } from "../store";
import { FlavorSwitcher } from "./ui";
import { useOverlay } from "../lib/focus";
import { FLAVOR_MAP } from "../data";
import { flyToCart, rp } from "../lib/utils";

const pill =
  "inline-flex items-center gap-2 rounded-full border-2 border-ink bg-cream px-4 py-2.5 font-mono text-[0.72rem] font-bold uppercase tracking-wider text-ink transition-transform duration-200 hover:-translate-y-0.5 hover:rotate-[-1.5deg] active:scale-95";

export function SoundToggle({ className = "", tone = "pill" }: { className?: string; tone?: "pill" | "line" }) {
  const sound = useStore((s) => s.sound);
  const toggle = useStore((s) => s.toggleSound);
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={sound}
      aria-label={sound ? "Sound effects on. Click to mute." : "Sound effects off. Click to turn on."}
      className={tone === "pill" ? `${pill} ${className}` : `btn btn-line ${className}`}
    >
      <span aria-hidden="true">{sound ? "♪" : "✕"}</span>
      SOUND {sound ? "ON" : "OFF"}
    </button>
  );
}

export function MotionToggle({ className = "" }: { className?: string }) {
  const r = useStore((s) => s.reduceMotion);
  const toggle = useStore((s) => s.toggleReduce);
  return (
    <button type="button" onClick={toggle} aria-pressed={r} className={`btn btn-line ${className}`}>
      MOTION {r ? "REDUCED" : "FULL"}
    </button>
  );
}

export function Header() {
  const items = useStore((s) => s.items);
  const setMenu = useStore((s) => s.setMenu);
  const setCart = useStore((s) => s.setCart);
  const navigate = useStore((s) => s.navigate);
  const count = cartCount(items);
  const [origin, setOrigin] = useState({ x: 0, y: 0 });
  const menuBtn = useRef<HTMLButtonElement>(null);

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex items-center justify-between px-4 py-4 md:px-8 md:py-6">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            navigate("top");
          }}
          data-cursor="OPEN"
          className={`${pill} pointer-events-auto !px-5 font-display !text-sm !tracking-tight`}
          aria-label="FIZZLAB — back to top"
        >
          FIZZLAB<span aria-hidden="true" className="text-flavor" style={{ WebkitTextStroke: "1.5px #141414" }}>●</span>
        </a>
        <div className="pointer-events-auto flex items-center gap-2 md:gap-3">
          <span className="hidden lg:block">
            <SoundToggle />
          </span>
          <button
            type="button"
            data-cart-btn
            data-cursor="OPEN"
            onClick={() => setCart(true)}
            className={`${pill} !bg-flavor !text-flavor-ink`}
            aria-label={`Open cart, ${count} item${count === 1 ? "" : "s"}`}
          >
            CART
            <motion.span
              key={count}
              initial={count > 0 ? { scale: 1 } : false}
              animate={count > 0 ? { scale: [1, 1.7, 0.9, 1], rotate: [0, -10, 6, 0] } : {}}
              transition={{ duration: 0.5 }}
              className="inline-flex min-w-[1.6rem] items-center justify-center rounded-full bg-[var(--f-ink)] px-1.5 py-0.5 text-[0.7rem] text-[var(--f-bg)]"
            >
              {count}
            </motion.span>
          </button>
          <button
            ref={menuBtn}
            type="button"
            data-cursor="OPEN"
            aria-haspopup="dialog"
            aria-label="Open menu"
            onClick={() => {
              const b = menuBtn.current?.getBoundingClientRect();
              if (b) setOrigin({ x: b.left + b.width / 2, y: b.top + b.height / 2 });
              setMenu(true);
            }}
            className={pill}
          >
            MENU
            <span aria-hidden="true" className="relative block h-3 w-4">
              <span className="absolute left-0 top-0 h-0.5 w-4 bg-ink" />
              <span className="absolute bottom-0 left-0 h-0.5 w-4 bg-ink" />
            </span>
          </button>
        </div>
      </header>
      <MenuOverlay origin={origin} />
    </>
  );
}

function MenuOverlay({ origin }: { origin: { x: number; y: number } }) {
  const open = useStore((s) => s.menuOpen);
  const setMenu = useStore((s) => s.setMenu);
  const navigate = useStore((s) => s.navigate);
  const reduce = useStore((s) => s.reduceMotion);
  const flavorId = useStore((s) => s.flavorId);
  const ref = useRef<HTMLDivElement>(null);
  useOverlay(ref, open, () => setMenu(false));
  const f = FLAVOR_MAP[flavorId];
  const ox = origin.x || window.innerWidth - 60;
  const oy = origin.y || 40;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={ref}
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="fixed inset-0 z-[60] overflow-y-auto bg-flavor text-flavor-ink"
          initial={reduce ? { opacity: 0 } : { clipPath: `circle(0px at ${ox}px ${oy}px)` }}
          animate={reduce ? { opacity: 1 } : { clipPath: `circle(160vmax at ${ox}px ${oy}px)` }}
          exit={reduce ? { opacity: 0 } : { clipPath: `circle(0px at ${ox}px ${oy}px)` }}
          transition={{ duration: reduce ? 0.2 : 0.8, ease: [0.65, 0, 0.2, 1] }}
        >
          <div className="grid-lines pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
          <div className="relative flex min-h-full flex-col px-4 py-4 md:px-8 md:py-6">
            <div className="flex items-center justify-between">
              <span className={`${pill} font-display !text-sm !tracking-tight !px-5`}>FIZZLAB</span>
              <button type="button" onClick={() => setMenu(false)} className={pill} data-cursor="OPEN" data-autofocus>
                CLOSE
                <span aria-hidden="true" className="relative block h-3 w-3">
                  <span className="absolute left-0 top-1/2 h-0.5 w-3 rotate-45 bg-ink" />
                  <span className="absolute left-0 top-1/2 h-0.5 w-3 -rotate-45 bg-ink" />
                </span>
              </button>
            </div>

            <nav aria-label="Primary" className="my-auto py-10">
              <ul>
                {NAV.map((n, i) => (
                  <li key={n.id} className="overflow-hidden border-b border-current/30 last:border-0">
                    <motion.a
                      href={`#${n.id}`}
                      data-cursor="OPEN"
                      onClick={(e) => {
                        e.preventDefault();
                        setMenu(false);
                        navigate(n.id);
                      }}
                      initial={{ y: "110%" }}
                      animate={{ y: 0 }}
                      exit={{ y: "110%" }}
                      transition={{ delay: reduce ? 0 : 0.35 + i * 0.08, duration: 0.7, ease: [0.2, 0.9, 0.2, 1] }}
                      className="group flex items-baseline gap-4 py-2 font-display text-[clamp(2.2rem,9vw,6.5rem)] uppercase leading-[1.05] md:gap-8"
                    >
                      <span className="meta !text-xs md:!text-sm">0{i + 1} /</span>
                      <span className="outline-text-thin hover-fill">
                        {n.label}
                      </span>
                      <span aria-hidden="true" className="ml-auto -translate-x-3 self-center text-[0.6em] opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100">
                        →
                      </span>
                    </motion.a>
                  </li>
                ))}
              </ul>
            </nav>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ delay: reduce ? 0 : 0.7, duration: 0.5 }}
              className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between"
            >
              <div>
                <p className="meta mb-3">Pick your world — now: {f.name}</p>
                <FlavorSwitcher variant="menu" />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  className="btn btn-ink"
                  onClick={() => {
                    setMenu(false);
                    navigate("packs");
                  }}
                >
                  Shop the pack →
                </button>
                <MenuToggles />
              </div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function MenuToggles() {
  return (
    <>
      <SoundToggle tone="line" />
      <MotionToggle />
    </>
  );
}

export function MobileBar() {
  const flavorId = useStore((s) => s.flavorId);
  const menu = useStore((s) => s.menuOpen);
  const cart = useStore((s) => s.cartOpen);
  const checkout = useStore((s) => s.checkout);
  const addCan = useStore((s) => s.addCan);
  const f = FLAVOR_MAP[flavorId];
  const hidden = menu || cart || checkout;
  return (
    <div
      className={`fixed inset-x-3 bottom-3 z-40 md:hidden transition-all duration-300 ${hidden ? "pointer-events-none translate-y-24 opacity-0" : ""}`}
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="flex items-center justify-between gap-2 rounded-full border-2 border-ink bg-cream py-2 pl-3 pr-2 text-ink shadow-[0_6px_0_#141414]">
        <FlavorSwitcher variant="dots" />
        <button
          type="button"
          onClick={(e) => {
            addCan(flavorId, 1);
            flyToCart(e.currentTarget, flavorId);
          }}
          className="flex items-center gap-2 rounded-full border-2 border-ink bg-flavor px-4 py-2.5 font-mono text-[0.68rem] font-bold uppercase tracking-wider text-flavor-ink active:scale-95"
          aria-label={`Add ${f.name} to cart, ${rp(f.price)}`}
        >
          {f.short} {rp(f.price).replace("Rp ", "")} +
        </button>
      </div>
    </div>
  );
}

export { cartSubtotal };
