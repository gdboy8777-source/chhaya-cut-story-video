import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import Character from "./Character";
import { BackLayer, FrontLayer, MidLayer, glows } from "./Rooms";
import { Bubbles } from "./SpeechBubble";
import { Insert } from "./Inserts";
import { Rain } from "./RoomKit";
import { handheld } from "./actors";
import { DURATION, ENTRY_LIST, Entry, THUNDER_F, actorY, entryAt, insAt } from "./director";
import { CharId, Pt, SETS } from "./story";
import { H, W } from "./theme";
import "./fonts";

export type EpisodeProps = {
  /** 0 = tripod, 1 = natural handheld, 2 = documentary shaky */
  handheld: number;
  bubbles: boolean;
  boil: boolean; // hand-drawn "line boil" on characters
  grain: boolean;
};

export const defaultEpisodeProps: EpisodeProps = { handheld: 1, bubbles: true, boil: true, grain: true };

function cameraAt(e: Entry, f: number) {
  const ks = e.cams;
  if (f <= ks[0].f) return ks[0];
  let i = 0;
  while (i < ks.length - 2 && f >= ks[i + 1].f) i++;
  const a = ks[i];
  const b = ks[Math.min(i + 1, ks.length - 1)];
  if (f >= b.f) return b;
  const t = interpolate(f, [a.f, b.f], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  return { cx: a.cx + (b.cx - a.cx) * t, cy: a.cy + (b.cy - a.cy) * t, z: a.z + (b.z - a.z) * t };
}

const GRADE: Record<string, { c: string; o: number }> = {
  day: { c: "#fff0d2", o: 0.12 },
  eve: { c: "#f0a070", o: 0.4 },
  night: { c: "#5a6aa8", o: 0.58 },
  dawn: { c: "#a8b6e0", o: 0.34 },
};

export const Episode: React.FC<Partial<EpisodeProps>> = (props) => {
  const p = { ...defaultEpisodeProps, ...props };
  const f = useCurrentFrame();
  const e = entryAt(f);
  const bg = SETS[e.set].bg;

  const base = cameraAt(e, f);
  const hd = handheld(f, p.handheld);
  const z = base.z * hd.zoom;

  const layerTransform = (depth: number) => {
    const zd = 1 + (z - 1) * depth;
    const cxd = W / 2 + (base.cx - W / 2) * depth;
    const cyd = H / 2 + (base.cy - H / 2) * depth;
    return `translate(${W / 2 + hd.dx}px, ${H / 2 + hd.dy}px) rotate(${hd.rot}deg) scale(${zd}) translate(${-cxd}px, ${-cyd}px)`;
  };
  const project = (pt: Pt): Pt => {
    const r = (hd.rot * Math.PI) / 180;
    const x = (pt.x - base.cx) * z;
    const y = (pt.y - base.cy) * z;
    return { x: W / 2 + hd.dx + x * Math.cos(r) - y * Math.sin(r), y: H / 2 + hd.dy + x * Math.sin(r) + y * Math.cos(r) };
  };

  const order = [...e.who].sort((a: CharId, b: CharId) => actorY(a, f, e) - actorY(b, f, e));
  const boilId = `boil-${Math.floor(f / 3) % 3}`;

  // ───── cuts: dip to black only on "time" cuts, hard cuts for phone intercuts ─────
  const dIn = e.dip ?? 0;
  const inA = dIn ? 1 - Math.min(1, (f - e.from) / dIn) : 0;
  const nxt = ENTRY_LIST[e.k + 1];
  const outA = nxt && nxt.dip ? Math.max(0, Math.min(1, (f - (e.to - 8)) / 8)) * 0.9 : 0;
  const black = Math.max(inA, outA);
  const fade =
    interpolate(f, [0, 24], [0, 1], { extrapolateRight: "clamp" }) * interpolate(f, [DURATION - 70, DURATION - 4], [1, 0], { extrapolateLeft: "clamp" });

  const ins = insAt(f);
  const insT = ins ? (f - ins.from) / Math.max(1, ins.to - ins.from) : 0;
  const insOp = ins ? Math.min(1, (f - ins.from) / 6, (ins.to - f) / 6) : 0;

  // lightning + impact flash
  let flash = 0;
  for (const tf of THUNDER_F) {
    const d = f - tf;
    if (d >= 0 && d < 8) flash = Math.max(flash, (1 - d / 8) * 0.38);
    if (d >= 12 && d < 18) flash = Math.max(flash, (1 - (d - 12) / 6) * 0.25);
  }
  const g = GRADE[e.tod];
  const lights = glows(e, f);
  const rainy = bg === "road" || (e.tod === "night" && bg === "village" && false);

  return (
    <AbsoluteFill style={{ background: "#120d1c", overflow: "hidden" }}>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <defs>
          {[0, 1, 2].map((s) => (
            <filter key={s} id={`boil-${s}`} x="-5%" y="-5%" width="110%" height="110%">
              <feTurbulence type="fractalNoise" baseFrequency="0.018 0.022" numOctaves={2} seed={s * 7 + 3} result="n" />
              <feDisplacementMap in="SourceGraphic" in2="n" scale={4.2} xChannelSelector="R" yChannelSelector="G" />
            </filter>
          ))}
          <filter id="grain-f" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={Math.floor(f / 2) % 9} />
            <feColorMatrix type="saturate" values="0" />
          </filter>
        </defs>
      </svg>

      <AbsoluteFill style={{ opacity: fade }}>
        {/* world: room + characters share ONE transform so feet never slide */}
        <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transformOrigin: "0 0", transform: layerTransform(1) }}>
          <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
            <BackLayer f={f} e={e} />
            <g filter={p.boil ? `url(#${boilId})` : undefined}>
              {order.map((id) => (
                <Character key={id} id={id} frame={f} />
              ))}
            </g>
            <MidLayer f={f} e={e} />
          </svg>
        </div>

        {/* tod colour grade (multiply) + practical light glows */}
        <div style={{ position: "absolute", inset: 0, background: g.c, opacity: g.o, mixBlendMode: "multiply", pointerEvents: "none" }} />
        <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transformOrigin: "0 0", transform: layerTransform(1), pointerEvents: "none", mixBlendMode: "screen" }}>
          <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
            <defs>
              {lights.map((l, i) => (
                <radialGradient key={i} id={`glow-${i}`}>
                  <stop offset="0" stopColor={l.c ?? "#ffc97a"} stopOpacity={l.a} />
                  <stop offset="0.5" stopColor={l.c ?? "#ffc97a"} stopOpacity={l.a * 0.28} />
                  <stop offset="1" stopColor={l.c ?? "#ffc97a"} stopOpacity={0} />
                </radialGradient>
              ))}
            </defs>
            {lights.map((l, i) => (
              <circle key={i} cx={l.x} cy={l.y} r={l.r} fill={`url(#glow-${i})`} />
            ))}
          </svg>
        </div>

        {/* foreground plane: moves more than the world (parallax) */}
        <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transformOrigin: "0 0", transform: layerTransform(1.45), pointerEvents: "none", filter: "blur(1.6px)" }}>
          <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
            <FrontLayer f={f} e={e} />
          </svg>
        </div>
        {rainy && (
          <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
            <Rain f={f * 1.6} x={0} y={0} w={W} h={H} n={90} speed={26} opacity={0.5} len={52} />
            <Rain f={f} x={0} y={0} w={W} h={H} n={60} speed={18} opacity={0.35} len={30} />
          </svg>
        )}

        {/* close-up cutaways */}
        {ins && (
          <AbsoluteFill style={{ opacity: insOp }}>
            <div style={{ position: "absolute", inset: 0, transform: `translate(${hd.dx}px,${hd.dy}px) rotate(${hd.rot}deg) scale(${1.02 + insT * 0.05})` }}>
              <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0 }}>
                <Insert kind={ins.kind} t={insT} f={f} />
              </svg>
            </div>
          </AbsoluteFill>
        )}

        {p.bubbles && ins?.kind !== "notebook" && <Bubbles frame={f} project={project} />}

        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 52%, rgba(90,40,70,0.42) 100%)", mixBlendMode: "multiply", pointerEvents: "none" }} />
        {p.grain && (
          <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, mixBlendMode: "overlay", opacity: 0.09, pointerEvents: "none" }}>
            <rect width={W} height={H} filter="url(#grain-f)" />
          </svg>
        )}
        {flash > 0 && <div style={{ position: "absolute", inset: 0, background: "#e8f0ff", opacity: flash, mixBlendMode: "screen", pointerEvents: "none" }} />}
        <ImpactFlash f={f} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "#0d0914", opacity: black, pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};

import { IMPACT_FRAME } from "./director";
const ImpactFlash: React.FC<{ f: number }> = ({ f }) => {
  const d = f - IMPACT_FRAME;
  if (d < 0 || d > 14) return null;
  const o = d < 3 ? 0.85 : 0.85 * (1 - (d - 3) / 11);
  return <div style={{ position: "absolute", inset: 0, background: "#fffbe0", opacity: o, pointerEvents: "none" }} />;
};
