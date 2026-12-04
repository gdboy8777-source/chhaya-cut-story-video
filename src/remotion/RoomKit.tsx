import React from "react";
import { random } from "remotion";
import { C } from "./theme";
import type { Tod } from "./story";

export const INK = C.ink;

export const SKY: Record<Tod, [string, string]> = {
  day: ["#8fcbe6", "#e3f2ee"],
  eve: ["#e9788a", "#f7c77a"],
  night: ["#0f1630", "#2a3862"],
  dawn: ["#7f98c8", "#f3c4ae"],
};

export const Box: React.FC<{ x: number; y: number; w: number; h: number; fill: string; r?: number; sw?: number; op?: number }> = ({ x, y, w, h, fill, r = 0, sw = 5, op }) => (
  <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} stroke={INK} strokeWidth={sw} opacity={op} />
);

export const Rain: React.FC<{ f: number; x: number; y: number; w: number; h: number; n: number; speed: number; opacity?: number; len?: number; color?: string }> = ({
  f, x, y, w, h, n, speed, opacity = 0.6, len = 22, color = "#cfe0ff",
}) => (
  <g opacity={opacity} stroke={color} strokeWidth={2.5} strokeLinecap="round">
    {Array.from({ length: n }).map((_, i) => {
      const rx = x + random(`rx${i}`) * w;
      const off = random(`ry${i}`) * h;
      const sp = speed * (0.8 + random(`rs${i}`) * 0.5);
      const ry = y + ((f * sp + off) % (h + 40)) - 20;
      return <line key={i} x1={rx} y1={ry} x2={rx - len * 0.28} y2={ry + len} />;
    })}
  </g>
);

/** window with sky (+ rain at night) */
export const Window: React.FC<{ id: string; x: number; y: number; w: number; h: number; tod: Tod; f: number; rain?: boolean; city?: boolean; bars?: boolean }> = ({
  id, x, y, w, h, tod, f, rain, city, bars,
}) => {
  const [a, b] = SKY[tod];
  return (
    <g>
      <defs>
        <linearGradient id={`sk-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </linearGradient>
        <clipPath id={`wc-${id}`}>
          <rect x={x} y={y} width={w} height={h} />
        </clipPath>
      </defs>
      <rect x={x} y={y} width={w} height={h} fill={`url(#sk-${id})`} />
      <g clipPath={`url(#wc-${id})`}>
        {city && (
          <g>
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const bw = w / 5.2;
              const bh = h * (0.35 + random(`bd${id}${i}`) * 0.4);
              return (
                <g key={i}>
                  <rect x={x + i * bw * 0.95} y={y + h - bh} width={bw} height={bh} fill={tod === "night" ? "#10172f" : "#8a93a8"} />
                  {tod === "night" &&
                    Array.from({ length: 6 }).map((_, j) => (
                      <rect key={j} x={x + i * bw * 0.95 + 8 + (j % 2) * 24} y={y + h - bh + 12 + Math.floor(j / 2) * 26} width={12} height={12} fill={random(`w${id}${i}${j}`) > 0.4 ? "#ffd98a" : "#2a3862"} />
                    ))}
                </g>
              );
            })}
          </g>
        )}
        {!city && (
          <g>
            <path d={`M ${x},${y + h} L ${x + w * 0.25},${y + h * 0.7} L ${x + w * 0.5},${y + h} Z`} fill={tod === "night" ? "#101833" : "#6b8d5a"} opacity={0.7} />
            <path d={`M ${x + w * 0.45},${y + h} L ${x + w * 0.78},${y + h * 0.62} L ${x + w},${y + h} Z`} fill={tod === "night" ? "#101833" : "#5b7d4c"} opacity={0.6} />
          </g>
        )}
        {rain && <Rain f={f} x={x} y={y} w={w} h={h} n={24} speed={14} opacity={0.75} />}
        {tod === "night" && !rain && !city && [0, 1, 2, 3, 4].map((i) => <circle key={i} cx={x + random(`st${id}${i}`) * w} cy={y + random(`sy${id}${i}`) * h * 0.5} r={2.2} fill="#fff7d6" />)}
      </g>
      <rect x={x} y={y} width={w} height={h} fill="none" stroke={INK} strokeWidth={8} />
      {bars ? (
        <path d={`M ${x + w * 0.25},${y} V ${y + h} M ${x + w * 0.5},${y} V ${y + h} M ${x + w * 0.75},${y} V ${y + h}`} stroke={INK} strokeWidth={6} />
      ) : (
        <path d={`M ${x + w / 2},${y} V ${y + h} M ${x},${y + h * 0.5} H ${x + w}`} stroke={INK} strokeWidth={7} />
      )}
      <rect x={x - 14} y={y + h} width={w + 28} height={16} rx={4} fill="#a88259" stroke={INK} strokeWidth={5} />
    </g>
  );
};

export const Clock: React.FC<{ x: number; y: number; r?: number; h: number; m: number }> = ({ x, y, r = 46, h, m }) => {
  const ma = (m / 60) * 360;
  const ha = ((h % 12) / 12) * 360 + (m / 60) * 30;
  return (
    <g transform={`translate(${x},${y})`}>
      <circle r={r} fill="#fffaf0" stroke={INK} strokeWidth={6} />
      {Array.from({ length: 12 }).map((_, i) => (
        <line key={i} x1={0} y1={-r + 6} x2={0} y2={-r + (i % 3 ? 11 : 15)} stroke={INK} strokeWidth={3} transform={`rotate(${i * 30})`} />
      ))}
      <line x1={0} y1={0} x2={0} y2={-r * 0.5} stroke={INK} strokeWidth={5} strokeLinecap="round" transform={`rotate(${ha})`} />
      <line x1={0} y1={0} x2={0} y2={-r * 0.78} stroke={INK} strokeWidth={3.5} strokeLinecap="round" transform={`rotate(${ma})`} />
      <circle r={4} fill={INK} />
    </g>
  );
};

export const Leaf: React.FC<{ x: number; y: number; s?: number; rot?: number; f?: number }> = ({ x, y, s = 1, rot = 0, f = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot + Math.sin(f / 40 + x) * 2}) scale(${s})`}>
    <path d="M 0,0 Q 120,-60 300,-30 Q 130,30 0,0 Z" fill="#5f8352" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M 0,0 Q 150,-14 290,-30" stroke={INK} strokeWidth={3} fill="none" opacity={0.6} />
  </g>
);

export const Hen: React.FC<{ x: number; y: number; f: number; seed: number; color?: string; s?: number }> = ({ x, y, f, seed, color = "#c9783a", s = 1 }) => {
  const peck = Math.max(0, Math.sin(f / 7 + seed * 3)) > 0.82 ? 1 : 0;
  const walk = Math.sin(f / 90 + seed) * 70;
  const dir = Math.cos(f / 90 + seed) > 0 ? 1 : -1;
  return (
    <g transform={`translate(${x + walk},${y}) scale(${dir * s},${s})`}>
      <ellipse cx={0} cy={4} rx={44} ry={8} fill={C.shadow} />
      <path d="M -34,-30 Q -56,-62 -40,-68 Q -26,-50 -20,-40 Z" fill={shadeOf(color)} stroke={INK} strokeWidth={3.5} />
      <ellipse cx={0} cy={-30} rx={38} ry={30} fill={color} stroke={INK} strokeWidth={4} />
      <path d="M -12,-34 Q 6,-56 26,-34 Q 6,-20 -12,-34 Z" fill={shadeOf(color)} opacity={0.7} />
      <g transform={`translate(30,${-52 + peck * 26}) rotate(${peck * 38})`}>
        <circle r={15} fill={color} stroke={INK} strokeWidth={4} />
        <path d="M 13,-2 L 28,3 L 13,8 Z" fill="#f0c04a" stroke={INK} strokeWidth={3} />
        <circle cx={5} cy={-4} r={2.8} fill={INK} />
        <path d="M -4,-15 q 5,-14 10,-2 q 4,-10 8,2" fill="#d9503f" stroke={INK} strokeWidth={2.5} />
        <path d="M 12,8 q 2,12 -3,14" fill="#d9503f" stroke={INK} strokeWidth={2.5} />
      </g>
      <path d="M -8,-2 V 12 M 10,-2 V 12" stroke={INK} strokeWidth={4} />
      <path d="M -16,12 H -2 M 4,12 H 18" stroke={INK} strokeWidth={4} strokeLinecap="round" />
    </g>
  );
};
const shadeOf = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, (n >> 16) - 40), g = Math.max(0, ((n >> 8) & 255) - 40), b = Math.max(0, (n & 255) - 40);
  return `rgb(${r},${g},${b})`;
};

export const Cot: React.FC<{ x: number; y: number; w: number; d: number; part: "back" | "front"; sheet: string; pattern?: "dots" | "patch" | "plain" }> = ({ x, y, w, d, part, sheet, pattern = "plain" }) => {
  // y = front-top edge, d = depth (perspective), legs go 75px below
  const inset = d * 0.55;
  if (part === "front") {
    return (
      <g>
        <rect x={x - 10} y={y} width={w + 20} height={28} rx={5} fill="#8a5a38" stroke={INK} strokeWidth={5} />
        <rect x={x} y={y + 28} width={22} height={76} fill="#7a4e30" stroke={INK} strokeWidth={5} />
        <rect x={x + w - 22} y={y + 28} width={22} height={76} fill="#7a4e30" stroke={INK} strokeWidth={5} />
        <path d={`M ${x + 6},${y + 8} H ${x + w - 6}`} stroke="#fff" strokeWidth={3} opacity={0.18} />
      </g>
    );
  }
  return (
    <g>
      <rect x={x + inset} y={y - d - 6} width={20} height={d + 40} fill="#6e4528" stroke={INK} strokeWidth={5} />
      <rect x={x + w - inset - 20} y={y - d - 6} width={20} height={d + 40} fill="#6e4528" stroke={INK} strokeWidth={5} />
      <path d={`M ${x},${y} L ${x + inset},${y - d} L ${x + w - inset},${y - d} L ${x + w},${y} Z`} fill={sheet} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {pattern === "dots" &&
        Array.from({ length: 24 }).map((_, i) => <circle key={i} cx={x + 50 + (i % 8) * (w - 100) / 7} cy={y - d * 0.75 + Math.floor(i / 8) * d * 0.3} r={5} fill="#fff" opacity={0.7} />)}
      {pattern === "patch" && (
        <g>
          <rect x={x + w * 0.2} y={y - d * 0.7} width={64} height={d * 0.45} rx={4} fill="#7e6a5e" stroke={INK} strokeWidth={3} />
          <rect x={x + w * 0.58} y={y - d * 0.55} width={52} height={d * 0.4} rx={4} fill="#9a8466" stroke={INK} strokeWidth={3} />
          <path d={`M ${x + w * 0.4},${y - d * 0.9} l 16,26 l -10,22 M ${x + w * 0.8},${y - d * 0.4} l -20,14`} stroke={INK} strokeWidth={3} fill="none" />
        </g>
      )}
      <ellipse cx={x + inset + 90} cy={y - d * 0.62} rx={72} ry={d * 0.34} fill="#fffaf0" stroke={INK} strokeWidth={5} />
    </g>
  );
};

/** soft foreground plant (depth 1.45, always a bit out of focus feeling) */
export const Foreground: React.FC<{ kind: "pot" | "leaves" | "none"; f: number }> = ({ kind, f }) => {
  const sway = Math.sin(f / 38) * 2.5;
  if (kind === "none") return null;
  if (kind === "leaves")
    return (
      <g opacity={0.95}>
        <Leaf x={-120} y={1010} s={1.7} rot={-24} f={f} />
        <Leaf x={-60} y={1130} s={1.5} rot={-48} f={f} />
        <Leaf x={2050} y={1030} s={-1.7} rot={-26} f={f} />
      </g>
    );
  return (
    <g opacity={0.95}>
      <g transform="translate(40,1050)">
        <path d="M -60,0 L 60,0 L 46,150 L -46,150 Z" fill="#6b3e3a" stroke={INK} strokeWidth={6} />
        <rect x={-70} y={-14} width={140} height={26} rx={8} fill="#7e4a42" stroke={INK} strokeWidth={6} />
        <g transform={`rotate(${sway},0,-10)`}>
          {[-40, -18, 0, 20, 42].map((a, i) => (
            <path key={i} d={`M 0,-10 Q ${a * 2.2},-110 ${a * 3.4},-${150 + (i % 2) * 40}`} stroke={INK} strokeWidth={5} fill="none" />
          ))}
          {[-40, -18, 0, 20, 42].map((a, i) => (
            <ellipse key={i} cx={a * 3.4} cy={-150 - (i % 2) * 40} rx={34} ry={64} fill={i % 2 ? "#4a6b45" : "#5f8352"} stroke={INK} strokeWidth={5} transform={`rotate(${a * 1.1},${a * 3.4},${-150 - (i % 2) * 40})`} />
          ))}
        </g>
      </g>
    </g>
  );
};
