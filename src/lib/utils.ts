import { useEffect, useRef, useState, type RefObject } from "react";
import { flushSync } from "react-dom";
import type Lenis from "lenis";
import { FLAVOR_MAP, type FlavorId } from "../data";
import { useStore } from "../store";

/* ---------- format ---------- */
export const rp = (n: number) => "Rp " + Math.round(n).toLocaleString("id-ID");

/* ---------- lenis singleton ---------- */
export const lenisRef: { current: Lenis | null } = { current: null };

export function scrollToId(id: string, immediate = false) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenisRef.current) lenisRef.current.scrollTo(el, { immediate, duration: 1.2, offset: 0 });
  else el.scrollIntoView({ behavior: immediate ? "auto" : "smooth" });
}

/* ---------- theme ---------- */
export function applyTheme(id: FlavorId) {
  const f = FLAVOR_MAP[id];
  const r = document.documentElement.style;
  r.setProperty("--f-bg", f.bg);
  r.setProperty("--f-ink", f.ink);
  r.setProperty("--f-accent", f.accent);
  r.setProperty("--f-soft", f.soft);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", f.bg);
}

useStore.subscribe((s, p) => {
  if (s.flavorId !== p.flavorId) applyTheme(s.flavorId);
});

/** gentle theme change (no wipe) — used by scroll-synced sections */
export function softSwitch(id: FlavorId) {
  const st = useStore.getState();
  if (st.flavorId === id) return;
  const root = document.documentElement;
  root.classList.add("theme-fade");
  st.setFlavor(id);
  window.setTimeout(() => root.classList.remove("theme-fade"), 700);
}

/** circle clip-path wipe expanding from the click point */
export function switchFlavor(id: FlavorId, origin?: { x: number; y: number }) {
  const st = useStore.getState();
  if (st.flavorId === id) return;
  const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };
  if (!doc.startViewTransition || st.reduceMotion) {
    softSwitch(id);
    playPssht();
    return;
  }
  const x = origin?.x ?? window.innerWidth / 2;
  const y = origin?.y ?? window.innerHeight / 2;
  const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  const vt = doc.startViewTransition(() => {
    flushSync(() => st.setFlavor(id));
    applyTheme(id);
  });
  vt.ready
    .then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 850, easing: "cubic-bezier(0.65, 0, 0.2, 1)", pseudoElement: "::view-transition-new(root)" }
      );
    })
    .catch(() => {});
  playPssht(0.5);
}

export function originOf(e: { clientX: number; clientY: number; currentTarget: EventTarget }) {
  const el = e.currentTarget as HTMLElement;
  if (e.clientX === 0 && e.clientY === 0 && el.getBoundingClientRect) {
    const b = el.getBoundingClientRect();
    return { x: b.left + b.width / 2, y: b.top + b.height / 2 };
  }
  return { x: e.clientX, y: e.clientY };
}

/* ---------- sound ---------- */
let audioCtx: AudioContext | null = null;
export function playPssht(volume = 1) {
  if (!useStore.getState().sound) return;
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    audioCtx = audioCtx ?? new AC();
    const ctx = audioCtx;
    const len = ctx.sampleRate * 0.55;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.6);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.setValueAtTime(2200, ctx.currentTime);
    filter.frequency.linearRampToValueAtTime(6000, ctx.currentTime + 0.5);
    const gain = ctx.createGain();
    gain.gain.value = 0.12 * volume;
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start();
  } catch {
    /* ignore */
  }
}

/* ---------- fly to cart ---------- */
export function flyToCart(from: HTMLElement | null, id: FlavorId | FlavorId[]) {
  const st = useStore.getState();
  playPssht();
  if (st.reduceMotion || !from) return;
  const target = document.querySelector<HTMLElement>("[data-cart-btn]");
  if (!target) return;
  const a = from.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  const ids = Array.isArray(id) ? id : [id];
  ids.slice(0, 3).forEach((fid, n) => {
    const f = FLAVOR_MAP[fid];
    const el = document.createElement("div");
    el.setAttribute("aria-hidden", "true");
    Object.assign(el.style, {
      position: "fixed",
      left: "0",
      top: "0",
      width: "26px",
      height: "46px",
      borderRadius: "7px 7px 9px 9px",
      background: f.bg,
      border: "2px solid #141414",
      zIndex: "200",
      pointerEvents: "none",
      boxShadow: "inset -5px 0 0 rgba(0,0,0,.15), inset 4px 0 0 rgba(255,255,255,.3)",
    });
    document.body.appendChild(el);
    const x0 = a.left + a.width / 2 - 13 + (n - 1) * 14;
    const y0 = a.top + a.height / 2 - 23;
    const x1 = b.left + b.width / 2 - 13;
    const y1 = b.top + b.height / 2 - 23;
    const mx = (x0 + x1) / 2;
    const my = Math.min(y0, y1) - 120;
    const anim = el.animate(
      [
        { transform: `translate(${x0}px, ${y0}px) scale(1) rotate(0deg)`, opacity: 1 },
        { transform: `translate(${mx}px, ${my}px) scale(1.2) rotate(200deg)`, opacity: 1, offset: 0.5 },
        { transform: `translate(${x1}px, ${y1}px) scale(0.25) rotate(380deg)`, opacity: 0.7 },
      ],
      { duration: 800 + n * 90, delay: n * 80, easing: "cubic-bezier(0.5, 0, 0.7, 0.4)", fill: "both" }
    );
    anim.onfinish = () => el.remove();
  });
}

/* ---------- hooks ---------- */
export function useMediaQuery(q: string, initial = false) {
  const [m, setM] = useState(() => (typeof window === "undefined" ? initial : window.matchMedia(q).matches));
  useEffect(() => {
    const mq = window.matchMedia(q);
    const h = () => setM(mq.matches);
    h();
    mq.addEventListener("change", h);
    return () => mq.removeEventListener("change", h);
  }, [q]);
  return m;
}

export function useInView<T extends Element>(ref: RefObject<T | null>, opts?: { once?: boolean; margin?: string; threshold?: number }) {
  const [v, setV] = useState(false);
  const once = opts?.once ?? true;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setV(true);
          if (once) io.disconnect();
        } else if (!once) setV(false);
      },
      { rootMargin: opts?.margin ?? "0px 0px -10% 0px", threshold: opts?.threshold ?? 0.05 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, once, opts?.margin, opts?.threshold]);
  return v;
}

export function useCountUp(target: number, active: boolean, duration = 900, decimals = 0) {
  const [val, setVal] = useState(0);
  const from = useRef(0);
  useEffect(() => {
    if (!active) return;
    const reduce = useStore.getState().reduceMotion;
    const start = performance.now();
    const f0 = reduce ? target : from.current;
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / duration);
      const e = 1 - Math.pow(1 - p, 3);
      const v = f0 + (target - f0) * e;
      from.current = v;
      setVal(v);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, active, duration]);
  return decimals ? val.toFixed(decimals) : Math.round(val).toString();
}

export function canWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
  } catch {
    return false;
  }
}

export function isLowEnd() {
  const n = navigator as Navigator & { deviceMemory?: number };
  return (n.hardwareConcurrency ?? 8) <= 2 || (n.deviceMemory ?? 8) <= 2;
}
