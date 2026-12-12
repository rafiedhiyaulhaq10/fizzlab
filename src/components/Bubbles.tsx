import { useEffect, useRef } from "react";
import { useStore } from "../store";

interface P {
  x: number;
  y: number;
  r: number;
  vy: number;
  ph: number;
  burst: boolean;
  a: number;
}

export default function Bubbles({ base = 22, className = "" }: { base?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduce = useStore((s) => s.reduceMotion);

  useEffect(() => {
    const cv = ref.current;
    if (!cv || reduce) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const small = window.innerWidth < 768;
    const lowEnd = ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) <= 4;
    const count = Math.round(base * (small ? 0.5 : 1) * (lowEnd ? 0.6 : 1));
    let w = 0;
    let h = 0;
    const resize = () => {
      w = cv.clientWidth;
      h = cv.clientHeight;
      cv.width = w;
      cv.height = h;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(cv);

    const mk = (burst = false, fromBottom = false): P => ({
      x: Math.random() * w,
      y: fromBottom || burst ? h + 20 + Math.random() * 80 : Math.random() * h,
      r: burst ? 4 + Math.random() * 16 : 3 + Math.random() * 12,
      vy: burst ? 120 + Math.random() * 180 : 14 + Math.random() * 30,
      ph: Math.random() * 6.28,
      burst,
      a: 0.25 + Math.random() * 0.35,
    });
    const ps: P[] = Array.from({ length: count }, () => mk());
    let color = "20,20,20";
    const readColor = () => {
      const hex = getComputedStyle(document.documentElement).getPropertyValue("--f-ink").trim();
      if (/^#[0-9a-f]{6}$/i.test(hex)) color = `${parseInt(hex.slice(1, 3), 16)},${parseInt(hex.slice(3, 5), 16)},${parseInt(hex.slice(5, 7), 16)}`;
    };
    readColor();

    let visible = true;
    const unsub = useStore.subscribe((s, p) => {
      if (s.burst !== p.burst && visible) {
        readColor();
        const n = small ? 10 : 20;
        for (let i = 0; i < n; i++) ps.push(mk(true));
      }
    });

    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(cv);

    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (!visible) {
        last = now;
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, w, h);
      for (let i = ps.length - 1; i >= 0; i--) {
        const p = ps[i];
        p.y -= p.vy * dt;
        p.ph += dt * 1.6;
        const x = p.x + Math.sin(p.ph) * 8;
        if (p.y < -30) {
          if (p.burst) {
            ps.splice(i, 1);
            continue;
          }
          Object.assign(p, mk(false, true));
          continue;
        }
        ctx.beginPath();
        ctx.arc(x, p.y, p.r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${color},${p.a})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = `rgba(255,255,255,${p.a * 0.25})`;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x - p.r * 0.3, p.y - p.r * 0.3, p.r * 0.22, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${p.a + 0.2})`;
        ctx.fill();
      }
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      unsub();
    };
  }, [base, reduce]);

  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />;
}
