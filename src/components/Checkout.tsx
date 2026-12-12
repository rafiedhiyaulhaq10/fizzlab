import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FLAVORS } from "../data";
import { cartSubtotal, shippingFor, useStore } from "../store";
import { rp } from "../lib/utils";
import { useOverlay } from "../lib/focus";
import Bubbles from "./Bubbles";
import CanSVG from "./CanSVG";

const field =
  "w-full rounded-2xl border-2 border-ink bg-white/70 px-4 py-3 font-body text-base text-ink placeholder:text-ink/40";

function Confetti() {
  const bits = useMemo(
    () =>
      Array.from({ length: 56 }, (_, i) => ({
        left: Math.random() * 100,
        dx: (Math.random() - 0.5) * 240,
        rot: 360 + Math.random() * 720,
        delay: Math.random() * 1.2,
        dur: 2.6 + Math.random() * 2,
        color: [...FLAVORS.map((f) => f.bg), "#141414", "#F4EEE4"][i % 6],
        w: 8 + Math.random() * 8,
        round: i % 3 === 0,
      })),
    []
  );
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {bits.map((b, i) => (
        <span
          key={i}
          className="absolute top-0 border border-ink/60"
          style={{
            left: `${b.left}%`,
            width: b.w,
            height: b.round ? b.w : b.w * 1.8,
            borderRadius: b.round ? "50%" : 2,
            background: b.color,
            ["--dx" as string]: `${b.dx}px`,
            ["--rot" as string]: `${b.rot}deg`,
            animation: `confetti-fall ${b.dur}s ${b.delay}s cubic-bezier(.3,.6,.5,1) forwards`,
          }}
        />
      ))}
    </div>
  );
}

export default function Checkout() {
  const step = useStore((s) => s.checkout);
  const setCheckout = useStore((s) => s.setCheckout);
  const items = useStore((s) => s.items);
  const order = useStore((s) => s.order);
  const placeOrder = useStore((s) => s.placeOrder);
  const flavorId = useStore((s) => s.flavorId);
  const reduce = useStore((s) => s.reduceMotion);
  const navigate = useStore((s) => s.navigate);
  const ref = useRef<HTMLDivElement>(null);
  const [pay, setPay] = useState("qris");
  const [form, setForm] = useState({ name: "", email: "", address: "", city: "" });
  const [sent, setSent] = useState(false);
  useOverlay(ref, !!step, () => setCheckout(null));

  const sub = cartSubtotal(items);
  const ship = shippingFor(sub);
  const total = sub + ship;
  const valid = form.name.trim() && form.address.trim() && form.city.trim() && /\S+@\S+/.test(form.email);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
    if (!valid || items.length === 0) return;
    placeOrder(form.name.trim(), total);
    setSent(false);
  };

  return (
    <AnimatePresence>
      {step && (
        <motion.div
          ref={ref}
          role="dialog"
          aria-modal="true"
          aria-label={step === "form" ? "Checkout" : "Order confirmed"}
          className="fixed inset-0 z-[80] overflow-y-auto bg-flavor text-flavor-ink"
          initial={{ opacity: 0, y: reduce ? 0 : 40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: reduce ? 0 : 40 }}
          transition={{ duration: 0.4, ease: [0.2, 0.9, 0.2, 1] }}
          data-lenis-prevent
        >
          <Bubbles base={26} />
          <div className="relative mx-auto flex min-h-full max-w-5xl flex-col px-4 py-6 md:px-8">
            <div className="mb-6 flex items-center justify-between">
              <span className="font-display text-lg">FIZZLAB</span>
              <button type="button" className="btn btn-line !px-4 !py-2" onClick={() => setCheckout(null)} data-autofocus>
                {step === "form" ? "Back ✕" : "Close ✕"}
              </button>
            </div>

            {step === "form" ? (
              <form onSubmit={submit} noValidate className="grid flex-1 gap-8 pb-10 lg:grid-cols-[1.2fr_1fr]">
                <div className="rounded-[2rem] border-2 border-ink bg-cream p-6 text-ink md:p-8">
                  <p className="meta mb-2">Mock checkout · no real payment</p>
                  <h2 className="font-display mb-6 text-3xl uppercase md:text-4xl">Where do we send the fizz?</h2>
                  <div className="grid gap-4 md:grid-cols-2">
                    <label className="block md:col-span-1">
                      <span className="meta mb-1 block">Full name</span>
                      <input className={field} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoComplete="name" required aria-invalid={sent && !form.name.trim()} placeholder="Nadia Rahma" />
                    </label>
                    <label className="block md:col-span-1">
                      <span className="meta mb-1 block">Email</span>
                      <input type="email" className={field} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete="email" required aria-invalid={sent && !/\S+@\S+/.test(form.email)} placeholder="you@fizz.lab" />
                    </label>
                    <label className="block md:col-span-2">
                      <span className="meta mb-1 block">Address</span>
                      <input className={field} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} autoComplete="street-address" required aria-invalid={sent && !form.address.trim()} placeholder="Jl. Gelembung No. 12" />
                    </label>
                    <label className="block md:col-span-2">
                      <span className="meta mb-1 block">City</span>
                      <input className={field} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} autoComplete="address-level2" required aria-invalid={sent && !form.city.trim()} placeholder="Jakarta" />
                    </label>
                  </div>

                  <fieldset className="mt-6">
                    <legend className="meta mb-2">Payment (dummy)</legend>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        ["qris", "QRIS"],
                        ["card", "Card"],
                        ["cod", "Cash on delivery"],
                      ].map(([v, l]) => (
                        <label
                          key={v}
                          className={`cursor-pointer rounded-2xl border-2 border-ink px-3 py-3 text-center font-mono text-xs font-bold uppercase tracking-wider transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-2 ${pay === v ? "bg-flavor text-flavor-ink" : "bg-white/60"}`}
                        >
                          <input type="radio" name="pay" value={v} checked={pay === v} onChange={() => setPay(v)} className="sr-only" />
                          {pay === v && "✓ "}
                          {l}
                        </label>
                      ))}
                    </div>
                  </fieldset>
                  {sent && !valid && (
                    <p role="alert" className="mt-4 rounded-xl border-2 border-ink bg-flavor px-4 py-2 text-sm font-bold text-flavor-ink">
                      Please fill in your name, a valid email, address and city.
                    </p>
                  )}
                </div>

                <aside className="h-fit rounded-[2rem] border-2 border-ink bg-ink p-6 text-cream md:p-8" aria-label="Order summary">
                  <h3 className="meta mb-4">Order summary</h3>
                  {items.length === 0 ? (
                    <p className="text-sm opacity-80">Your cart is empty — close this and add a can.</p>
                  ) : (
                    <ul className="mb-4 flex flex-col gap-3">
                      {items.map((i) => (
                        <li key={i.key} className="flex items-start justify-between gap-3 text-sm">
                          <span>
                            <span className="font-bold">
                              {i.qty}× {i.name}
                            </span>
                            <span className="meta block opacity-60">{i.detail}</span>
                          </span>
                          <span className="font-mono">{rp(i.qty * i.unit)}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="flex flex-col gap-2 border-t border-cream/30 pt-4 font-mono text-sm">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span>{rp(sub)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Shipping</span>
                      <span>{ship === 0 ? "FREE" : rp(ship)}</span>
                    </div>
                    <div className="mt-2 flex items-baseline justify-between font-display text-2xl text-accent">
                      <span>Total</span>
                      <span>{rp(total)}</span>
                    </div>
                  </div>
                  <button type="submit" className="btn btn-flavor mt-6 w-full !border-cream !py-4 !text-sm" disabled={items.length === 0}>
                    Place order →
                  </button>
                  <p className="meta mt-3 text-center opacity-60">Demo only. No data is processed.</p>
                </aside>
              </form>
            ) : (
              <div className="relative flex flex-1 flex-col items-center justify-center gap-6 py-10 text-center">
                <Confetti />
                <motion.div initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 200, damping: 12 }}>
                  <CanSVG flavor={flavorId} className="h-56 w-auto drop-shadow-[0_16px_0_rgba(0,0,0,0.15)] md:h-72" />
                </motion.div>
                <p className="meta">Order {order?.id}</p>
                <h2 className="font-display text-[clamp(2.4rem,9vw,6rem)] uppercase leading-[0.95]">
                  Order
                  <br />
                  confirmed!
                </h2>
                <p className="max-w-md text-lg">
                  Thanks{order?.name ? `, ${order.name.split(" ")[0]}` : ""}. {order?.count} cold, crisp, colorful cans are on their way. Total {rp(order?.total ?? 0)}.
                </p>
                <button
                  type="button"
                  className="btn btn-ink"
                  onClick={() => {
                    setCheckout(null);
                    navigate("top");
                  }}
                >
                  Back to the lab →
                </button>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
