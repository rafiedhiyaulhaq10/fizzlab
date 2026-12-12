import { useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FLAVORS, FLAVOR_MAP, FREE_SHIPPING } from "../data";
import { cartCount, cartSubtotal, useStore, type CartItem } from "../store";
import { rp, useMediaQuery } from "../lib/utils";
import { useOverlay } from "../lib/focus";
import { Stepper } from "./ui";
import CanSVG from "./CanSVG";

function Thumb({ item }: { item: CartItem }) {
  if (item.kind === "can" && item.flavor) {
    return (
      <div className="flex h-20 w-14 shrink-0 items-center justify-center rounded-xl border-2 border-ink" style={{ background: FLAVOR_MAP[item.flavor].soft }}>
        <CanSVG flavor={item.flavor} className="h-[4.2rem] w-auto" />
      </div>
    );
  }
  const cans = item.mix
    ? FLAVORS.flatMap((f) => Array(Math.min(item.mix![f.id], 3)).fill(f.id))
    : FLAVORS.map((f) => f.id);
  return (
    <div className="flex h-20 w-14 shrink-0 flex-wrap content-center items-center justify-center gap-0.5 rounded-xl border-2 border-ink bg-white/60 p-1" aria-hidden="true">
      {cans.slice(0, 6).map((id, i) => (
        <span key={i} className="h-5 w-3.5 rounded-[3px] border-[1.5px] border-ink" style={{ background: FLAVOR_MAP[id as keyof typeof FLAVOR_MAP].bg }} />
      ))}
    </div>
  );
}

export default function CartDrawer() {
  const open = useStore((s) => s.cartOpen);
  const setCart = useStore((s) => s.setCart);
  const items = useStore((s) => s.items);
  const setQty = useStore((s) => s.setQty);
  const remove = useStore((s) => s.remove);
  const setCheckout = useStore((s) => s.setCheckout);
  const navigate = useStore((s) => s.navigate);
  const reduce = useStore((s) => s.reduceMotion);
  const desktop = useMediaQuery("(min-width: 768px)", true);
  const ref = useRef<HTMLDivElement>(null);
  useOverlay(ref, open, () => setCart(false));

  const count = cartCount(items);
  const sub = cartSubtotal(items);
  const left = Math.max(0, FREE_SHIPPING - sub);
  const pct = Math.min(100, (sub / FREE_SHIPPING) * 100);

  const variants = desktop
    ? { initial: { x: "100%" }, animate: { x: 0 }, exit: { x: "100%" } }
    : { initial: { y: "100%" }, animate: { y: 0 }, exit: { y: "100%" } };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[70]">
          <motion.button
            type="button"
            aria-label="Close cart"
            tabIndex={-1}
            className="absolute inset-0 h-full w-full bg-ink/60"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCart(false)}
          />
          <motion.aside
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-label="Your cart"
            {...variants}
            transition={reduce ? { duration: 0.15 } : { type: "spring", stiffness: 280, damping: 32 }}
            className="absolute bottom-0 flex max-h-[88svh] w-full flex-col rounded-t-[2rem] border-2 border-ink bg-cream text-ink md:inset-y-0 md:right-0 md:max-h-none md:w-[480px] md:rounded-l-[2rem] md:rounded-tr-none"
          >
            <div className="flex items-center justify-between border-b-2 border-ink px-6 py-5">
              <h2 className="font-display text-xl uppercase">
                Your cart <span className="text-flavor" style={{ WebkitTextStroke: "1.5px #141414" }}>({count})</span>
              </h2>
              <button type="button" onClick={() => setCart(false)} className="btn btn-cream !px-4 !py-2" data-autofocus data-cursor="OPEN">
                Close ✕
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4" data-lenis-prevent>
              {items.length === 0 ? (
                <div className="flex h-full min-h-[240px] flex-col items-center justify-center gap-4 text-center">
                  <div className="flex gap-1.5" aria-hidden="true">
                    {FLAVORS.map((f) => (
                      <span key={f.id} className="h-12 w-7 rounded-md border-2 border-ink" style={{ background: f.bg }} />
                    ))}
                  </div>
                  <p className="font-display text-2xl uppercase">Nothing here. Yet.</p>
                  <p className="max-w-[26ch] text-sm opacity-70">Cold, crisp, colorful cans are waiting. Crack one.</p>
                  <button
                    type="button"
                    className="btn btn-flavor"
                    onClick={() => {
                      setCart(false);
                      navigate("packs");
                    }}
                  >
                    Shop the pack →
                  </button>
                </div>
              ) : (
                <ul className="flex flex-col gap-4">
                  <AnimatePresence initial={false}>
                    {items.map((it) => (
                      <motion.li
                        key={it.key}
                        layout
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, x: 60 }}
                        className="flex gap-4 border-b border-ink/15 pb-4"
                      >
                        <Thumb item={it} />
                        <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <p className="font-display text-sm uppercase leading-tight">{it.name}</p>
                              <button type="button" onClick={() => remove(it.key)} className="meta shrink-0 underline underline-offset-4 hover:no-underline" aria-label={`Remove ${it.name}`}>
                                Remove
                              </button>
                            </div>
                            <p className="meta mt-1 opacity-70">{it.detail}</p>
                          </div>
                          <div className="flex items-center justify-between">
                            <Stepper value={it.qty} min={0} onChange={(n) => setQty(it.key, n)} label={it.name} />
                            <p className="font-mono text-sm font-bold">{rp(it.unit * it.qty)}</p>
                          </div>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t-2 border-ink bg-white/50 px-6 pb-6 pt-4">
                <p className="meta mb-2" aria-live="polite">
                  {left > 0 ? `${rp(left)} more for free shipping` : "✓ Free shipping unlocked"}
                </p>
                <div
                  className="mb-4 h-3 overflow-hidden rounded-full border-2 border-ink bg-cream"
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(pct)}
                  aria-label="Progress to free shipping"
                >
                  <div className="h-full rounded-full bg-flavor transition-[width] duration-700" style={{ width: `${pct}%` }} />
                </div>
                <div className="mb-4 flex items-baseline justify-between">
                  <span className="meta">Subtotal</span>
                  <span className="font-display text-2xl">{rp(sub)}</span>
                </div>
                <button
                  type="button"
                  className="btn btn-flavor w-full !py-4 !text-sm"
                  onClick={() => {
                    setCart(false);
                    setCheckout("form");
                  }}
                >
                  Checkout →
                </button>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
