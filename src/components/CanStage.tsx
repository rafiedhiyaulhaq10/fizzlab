import { Component, Suspense, lazy, useEffect, useRef, useState, type ReactNode } from "react";
import { useStore } from "../store";
import { canWebGL, isLowEnd } from "../lib/utils";
import CanSVG from "./CanSVG";
import type { DragState } from "./Can3D";

const CanScene = lazy(() => import("./Can3D"));

class Boundary extends Component<{ onError: () => void; children: ReactNode }, { err: boolean }> {
  state = { err: false };
  static getDerivedStateFromError() {
    return { err: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.err ? null : this.props.children;
  }
}

export default function CanStage({
  mode = "hero",
  className = "",
  autoRotate = true,
  flavorOverride,
}: {
  mode?: "hero" | "element";
  className?: string;
  autoRotate?: boolean;
  flavorOverride?: string;
}) {
  const flavorId = useStore((s) => s.flavorId);
  const reduce = useStore((s) => s.reduceMotion);
  const wrap = useRef<HTMLDivElement>(null);
  const drag = useRef<DragState>({ dragging: false, rot: 0, vel: 0, px: 0, py: 0 });
  const [use3D, setUse3D] = useState(false);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(mode === "hero");
  const [low, setLow] = useState(false);
  const last = useRef({ x: 0, t: 0 });

  // decide capability + lazy mount (poster first)
  useEffect(() => {
    const ok = canWebGL() && !isLowEnd();
    setLow(window.innerWidth < 900);
    if (!ok) {
      setFailed(true);
      return;
    }
    const w = window as unknown as {
      requestIdleCallback?: (cb: () => void) => number;
      cancelIdleCallback?: (handle: number) => void;
    };
    const id = w.requestIdleCallback ? w.requestIdleCallback(() => setUse3D(true)) : window.setTimeout(() => setUse3D(true), 250);
    return () => {
      if (w.requestIdleCallback) w.cancelIdleCallback?.(id);
      else clearTimeout(id);
    };
  }, []);

  // pause rendering offscreen
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { rootMargin: "100px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // mouse follow
  useEffect(() => {
    const h = (e: PointerEvent) => {
      drag.current.px = (e.clientX / window.innerWidth) * 2 - 1;
      drag.current.py = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", h, { passive: true });
    return () => window.removeEventListener("pointermove", h);
  }, []);

  const onDown = (e: React.PointerEvent) => {
    drag.current.dragging = true;
    drag.current.vel = 0;
    last.current = { x: e.clientX, t: performance.now() };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    if (!drag.current.dragging) return;
    const dx = e.clientX - last.current.x;
    last.current.x = e.clientX;
    drag.current.rot += dx * 0.012;
    drag.current.vel = dx * 0.012;
  };
  const onUp = () => {
    drag.current.dragging = false;
  };
  // keyboard users can spin the can too
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    drag.current.rot += e.key === "ArrowLeft" ? -0.25 : 0.25;
    drag.current.vel = 0;
  };

  const show3D = use3D && !failed;

  return (
    <div
      ref={wrap}
      className={`select-none ${className}`}
      data-cursor="SPIN ↻"
      style={{ touchAction: "pan-y" }}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onKeyDown={onKey}
      tabIndex={0}
      role="group"
      aria-label={`Interactive 3D ${flavorOverride ?? flavorId} soda can. Drag to spin.`}
    >
      {/* poster / fallback */}
      <div
        aria-hidden={ready && show3D}
        className={`absolute inset-0 flex items-center justify-center transition-opacity duration-500 ${ready && show3D ? "pointer-events-none opacity-0" : "opacity-100"}`}
        style={!reduce && (!show3D || !ready) ? { animation: "float 4s ease-in-out infinite" } : undefined}
      >
        <CanSVG flavor={flavorId} className="h-[88%] w-auto drop-shadow-[0_24px_30px_rgba(0,0,0,0.25)]" />
      </div>
      {show3D && (
        <Boundary onError={() => setFailed(true)}>
          <Suspense fallback={null}>
            <div className={`absolute inset-0 transition-opacity duration-500 ${ready ? "opacity-100" : "opacity-0"}`}>
              <CanScene
                flavorId={flavorId}
                drag={drag}
                mode={mode}
                autoRotate={autoRotate}
                reduce={reduce}
                active={active}
                low={low}
                onFrame={() => setReady(true)}
              />
            </div>
          </Suspense>
        </Boundary>
      )}
    </div>
  );
}
