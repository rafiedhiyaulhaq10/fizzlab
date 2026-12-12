import { useId } from "react";
import { FLAVOR_MAP, type FlavorId } from "../data";

export function Fruit({ type, bg, ink, r = 17 }: { type: string; bg: string; ink: string; r?: number }) {
  if (type === "berry") {
    return (
      <g>
        {[
          [-7, 4],
          [7, 4],
          [0, -8],
        ].map(([x, y], i) => (
          <g key={i}>
            <circle cx={(x / 17) * r} cy={(y / 17) * r} r={r * 0.46} fill={ink} />
            <circle cx={(x / 17) * r - r * 0.12} cy={(y / 17) * r - r * 0.12} r={r * 0.1} fill={bg} />
          </g>
        ))}
      </g>
    );
  }
  if (type === "guava") {
    return (
      <g>
        <circle r={r} fill={ink} />
        <circle r={r * 0.82} fill={bg} />
        <circle r={r * 0.48} fill={ink} opacity={0.9} />
        {[0, 72, 144, 216, 288].map((a) => (
          <circle key={a} cx={Math.cos((a * Math.PI) / 180) * r * 0.3} cy={Math.sin((a * Math.PI) / 180) * r * 0.3} r={r * 0.07} fill={bg} />
        ))}
      </g>
    );
  }
  const segs = type === "lime" ? 8 : 10;
  return (
    <g>
      <circle r={r} fill={ink} />
      <circle r={r * 0.84} fill={bg} />
      {Array.from({ length: segs }).map((_, i) => {
        const a = (i / segs) * Math.PI * 2;
        return <line key={i} x1={0} y1={0} x2={Math.cos(a) * r * 0.8} y2={Math.sin(a) * r * 0.8} stroke={ink} strokeWidth={r * 0.1} />;
      })}
      <circle r={r * 0.14} fill={ink} />
    </g>
  );
}

/**
 * One can spec for the whole site. These numbers follow the hero 3D can
 * (width / height ≈ 0.53, label covers ~80% of the height, metal top and bottom).
 */
const CAN = {
  w: 160,
  h: 264,
  bodyX: 18,
  bodyY: 44,
  bodyW: 124,
  bodyH: 192,
  stripe: 12,
};

export default function CanSVG({
  flavor,
  className,
  title,
  style,
}: {
  flavor: FlavorId;
  className?: string;
  title?: string;
  style?: React.CSSProperties;
}) {
  const f = FLAVOR_MAP[flavor];
  const id = useId().replace(/:/g, "");
  const name = f.name.toUpperCase();
  const pillW = Math.min(112, name.length * 5.6 + 16);
  const { bodyX: bx, bodyY: by, bodyW: bw, bodyH: bh, stripe } = CAN;

  return (
    <svg
      viewBox={`0 0 ${CAN.w} ${CAN.h}`}
      className={className}
      style={style}
      role="img"
      aria-label={title ?? `${f.name} sparkling soda can`}
    >
      <defs>
        <linearGradient id={`sh${id}`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0.28" />
          <stop offset="0.16" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.27" stopColor="#fff" stopOpacity="0.42" />
          <stop offset="0.38" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.78" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.34" />
        </linearGradient>
        <linearGradient id={`al${id}`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#9da3aa" />
          <stop offset="0.3" stopColor="#f2f4f6" />
          <stop offset="0.6" stopColor="#c6cbd1" />
          <stop offset="1" stopColor="#80868d" />
        </linearGradient>
        <clipPath id={`body${id}`}>
          <rect x={bx} y={by} width={bw} height={bh} rx="4" />
        </clipPath>
      </defs>

      <ellipse cx={CAN.w / 2} cy={CAN.h - 10} rx="52" ry="5" fill="#141414" opacity="0.18" />

      {/* bottom dome */}
      <path
        d={`M${bx} ${by + bh} H${bx + bw} Q${bx + bw - 4} ${by + bh + 13} ${bx + bw - 14} ${by + bh + 16} H${bx + 14} Q${bx + 4} ${by + bh + 13} ${bx} ${by + bh} Z`}
        fill={`url(#al${id})`}
        stroke="#141414"
        strokeWidth="2"
        strokeLinejoin="round"
      />

      {/* body */}
      <rect x={bx} y={by} width={bw} height={bh} rx="4" fill={f.bg} stroke="#141414" strokeWidth="2" />

      {/* label — same order as the 3D can */}
      <g clipPath={`url(#body${id})`} fill={f.ink}>
        <rect x={bx} y={by} width={bw} height={stripe} />
        <rect x={bx} y={by + bh - stripe} width={bw} height={stripe} />
        <text
          x={CAN.w / 2}
          y={by + 26}
          textAnchor="middle"
          fontFamily="Space Mono, monospace"
          fontSize="5.4"
          letterSpacing="0.9"
          textLength="104"
          lengthAdjust="spacingAndGlyphs"
        >
          SMALL-BATCH SPARKLING SODA
        </text>
        <text
          x={CAN.w / 2}
          y={by + 68}
          textAnchor="middle"
          fontFamily="Unbounded, Arial Black, sans-serif"
          fontWeight="900"
          fontSize="34"
          textLength="92"
          lengthAdjust="spacingAndGlyphs"
        >
          FIZZ
        </text>
        <text
          x={CAN.w / 2}
          y={by + 104}
          textAnchor="middle"
          fontFamily="Unbounded, Arial Black, sans-serif"
          fontWeight="900"
          fontSize="34"
          textLength="72"
          lengthAdjust="spacingAndGlyphs"
        >
          LAB
        </text>
        <g transform={`translate(${CAN.w / 2} ${by + 130})`}>
          <Fruit type={f.fruit} bg={f.bg} ink={f.ink} r={14} />
        </g>
        <rect x={CAN.w / 2 - pillW / 2} y={by + 146} width={pillW} height="18" rx="9" fill={f.ink} />
        <text
          x={CAN.w / 2}
          y={by + 155}
          textAnchor="middle"
          dominantBaseline="middle"
          fontFamily="Unbounded, Arial Black, sans-serif"
          fontWeight="800"
          fontSize="8"
          letterSpacing="-0.1"
          fill={f.bg}
          textLength={Math.min(pillW - 10, name.length * 5.2)}
          lengthAdjust="spacingAndGlyphs"
        >
          {name}
        </text>
        <text
          x={CAN.w / 2}
          y={by + 175}
          textAnchor="middle"
          fontFamily="Space Mono, monospace"
          fontSize="5.4"
          letterSpacing="0.8"
          textLength="72"
          lengthAdjust="spacingAndGlyphs"
        >
          330 ML · {f.kcal} KCAL
        </text>
      </g>

      {/* cylinder shading */}
      <rect x={bx} y={by} width={bw} height={bh} rx="4" fill={`url(#sh${id})`} />

      {/* top dome + lid */}
      <path
        d={`M${bx} ${by} Q${bx + 1} ${by - 18} ${bx + 20} ${by - 26} H${bx + bw - 20} Q${bx + bw - 1} ${by - 18} ${bx + bw} ${by} Z`}
        fill={`url(#al${id})`}
        stroke="#141414"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <ellipse cx={CAN.w / 2} cy={by - 27} rx="42" ry="5" fill={`url(#al${id})`} stroke="#141414" strokeWidth="2" />
      <ellipse cx={CAN.w / 2} cy={by - 28} rx="26" ry="3.4" fill="#141414" opacity="0.2" />
      <rect x={CAN.w / 2 - 14} y={by - 30} width="28" height="5" rx="2.5" fill="#cfd4d9" stroke="#141414" strokeWidth="1.2" />
    </svg>
  );
}
