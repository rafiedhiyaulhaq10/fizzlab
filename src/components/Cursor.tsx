import { useEffect, useRef, useState } from "react";
import { useStore } from "../store";

export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const bub = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");
  const [enabled, setEnabled] = useState(false);
  const reduce = useStore((s) => s.reduceMotion);
  const hover = useRef(false);

  useEffect(() => {
    const ok = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    setEnabled(ok);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    document.documentElement.classList.add("has-cursor");
    let x = -100,
      y = -100,
      cx = -100,
      cy = -100,
      raf = 0;
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      const t = e.target as HTMLElement | null;
      const c = t?.closest?.("[data-cursor]") as HTMLElement | null;
      const l = c?.dataset.cursor ?? "";
      setLabel((p) => (p === l ? p : l));
      hover.current = !!t?.closest?.("a, button, input, label, [role=button]");
      if (dot.current) dot.current.dataset.hover = hover.current ? "1" : "0";
    };
    const leave = () => {
      x = -100;
      y = -100;
    };
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const k = reduce ? 1 : 0.22;
      cx += (x - cx) * k;
      cy += (y - cy) * k;
      if (dot.current) dot.current.style.transform = `translate3d(${cx - 7}px, ${cy - 7}px, 0)`;
      if (bub.current) bub.current.style.transform = `translate3d(${cx - 44}px, ${cy - 44}px, 0)`;
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    raf = requestAnimationFrame(loop);
    return () => {
      document.documentElement.classList.remove("has-cursor");
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
      cancelAnimationFrame(raf);
    };
  }, [enabled, reduce]);

  if (!enabled) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-[300]">
      <div
        ref={dot}
        className="fixed left-0 top-0 h-[14px] w-[14px] rounded-full bg-white mix-blend-difference transition-[width,height,margin,opacity] duration-200 data-[hover='1']:-ml-2 data-[hover='1']:-mt-2 data-[hover='1']:h-[30px] data-[hover='1']:w-[30px]"
        style={{ opacity: label ? 0 : 1 }}
      />
      <div ref={bub} className="fixed left-0 top-0 h-[88px] w-[88px]">
        <div
          className="flex h-full w-full items-center justify-center rounded-full border-2 border-cream bg-ink text-center font-mono text-[0.68rem] font-bold uppercase leading-tight tracking-wider text-cream transition-transform duration-300"
          style={{ transform: label ? "scale(1)" : "scale(0)", transitionTimingFunction: "cubic-bezier(.3,1.6,.5,1)" }}
        >
          {label}
        </div>
      </div>
    </div>
  );
}
