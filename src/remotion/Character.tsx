import React from "react";
import { noise2D } from "@remotion/noise";
import { CharId } from "./story";
import { C, EMOTIONS, Emotion } from "./theme";
import { entryAt } from "./director";
import {
  Arm, FORE, HEAD_CENTER, UPPER, actorState, activeAct, armsAt, blinkAt, emotionAt, gazeAt, handLocal, mouthAt, speakEnv,
} from "./actors";

type Look = {
  skin: string;
  headwear: "scarf" | "hair" | "tupi" | "police" | "none";
  cloth: string; // scarf or hair colour
  hairBack?: string;
  top: string;
  topLight: string;
  bottom: "lungi" | "dress" | "saree" | "trousers" | "shorts" | "coat";
  bottomColor: string;
  hem: string;
  brow: string;
  glasses?: boolean;
  wrinkles?: boolean;
  lashes?: boolean;
  moustache?: boolean;
  stubble?: boolean;
  beard?: boolean;
  forearm: "sleeve" | "skin";
  cane?: boolean;
  scar?: boolean;
  gamcha?: boolean;
  badge?: boolean;
  steth?: boolean;
  shoe?: string;
};

const INK = C.ink;
const SW = 5;

export const LOOKS: Record<CharId, Look> = {
  ami: { skin: "#e0b184", headwear: "hair", cloth: "#2b1d33", top: "#2f7f7a", topLight: "#6bb3a8", bottom: "trousers", bottomColor: "#3a3f5c", hem: "#3a3f5c", brow: INK, stubble: true, forearm: "sleeve" },
  amiOld: { skin: "#d9ab80", headwear: "hair", cloth: "#9b95a3", top: "#5b7f86", topLight: "#8fb0b4", bottom: "trousers", bottomColor: "#4a4f66", hem: "#4a4f66", brow: "#8b8591", stubble: true, wrinkles: true, glasses: true, forearm: "sleeve" },
  choto: { skin: "#c99468", headwear: "hair", cloth: "#2b1d33", top: "#7f9a55", topLight: "#a9bf7c", bottom: "lungi", bottomColor: "#7a4a3a", hem: "#e8d9b8", brow: INK, moustache: true, forearm: "skin", scar: true, gamcha: true },
  ma: { skin: "#d9b48f", headwear: "scarf", cloth: "#efe6d8", hairBack: "#a39ca6", top: "#f0e8da", topLight: "#ffffff", bottom: "saree", bottomColor: "#e9dfcd", hem: "#a14f63", brow: "#8b8591", wrinkles: true, forearm: "sleeve" },
  maOld: { skin: "#d2ab86", headwear: "scarf", cloth: "#e3dccf", hairBack: "#bdb7c2", top: "#e8e0d2", topLight: "#ffffff", bottom: "saree", bottomColor: "#ddd3c1", hem: "#a14f63", brow: "#aaa4b0", wrinkles: true, glasses: true, cane: true, forearm: "sleeve" },
  bou: { skin: "#e5b894", headwear: "scarf", cloth: "#d9503f", top: "#e3a83b", topLight: "#f2cf7d", bottom: "dress", bottomColor: "#c98a2b", hem: "#f4dca0", brow: INK, lashes: true, forearm: "sleeve" },
  pola: { skin: "#d9a679", headwear: "hair", cloth: "#2b1d33", top: "#f4efe3", topLight: "#ffffff", bottom: "shorts", bottomColor: "#2e3a66", hem: "#2e3a66", brow: INK, forearm: "sleeve" },
  wife: { skin: "#f0cca6", headwear: "hair", cloth: "#2b1d33", hairBack: "#2b1d33", top: "#b9627a", topLight: "#e0a1b2", bottom: "dress", bottomColor: "#a14f63", hem: "#f4dca0", brow: INK, lashes: true, forearm: "sleeve" },
  police: { skin: "#d3a073", headwear: "police", cloth: "#6e7b4a", top: "#8f9a62", topLight: "#b2bc86", bottom: "trousers", bottomColor: "#5d6a3e", hem: "#5d6a3e", brow: INK, moustache: true, badge: true, forearm: "sleeve", shoe: "#1c1222" },
  uncle: { skin: "#c99b72", headwear: "tupi", cloth: "#b9b3bd", top: "#efe7d6", topLight: "#ffffff", bottom: "lungi", bottomColor: "#4a6b8c", hem: "#e8d9b8", brow: "#8b8591", moustache: true, beard: true, wrinkles: true, forearm: "sleeve" },
  aunt: { skin: "#e0b690", headwear: "scarf", cloth: "#2f7f7a", top: "#2f7f7a", topLight: "#6bb3a8", bottom: "dress", bottomColor: "#26645f", hem: "#f4dca0", brow: INK, lashes: true, forearm: "sleeve" },
  doctor: { skin: "#d8a678", headwear: "hair", cloth: "#2b1d33", top: "#f4f1ea", topLight: "#ffffff", bottom: "coat", bottomColor: "#f4f1ea", hem: "#d9d4c8", brow: INK, glasses: true, steth: true, forearm: "sleeve" },
  neighbor: { skin: "#bf8f63", headwear: "hair", cloth: "#3a2a2e", top: "#a37a45", topLight: "#c79d63", bottom: "lungi", bottomColor: "#4a4f6b", hem: "#d8c8a0", brow: INK, moustache: true, forearm: "skin", gamcha: true },
  mourner: { skin: "#d0a07a", headwear: "tupi", cloth: "#6c6c6c", top: "#e9e2d0", topLight: "#ffffff", bottom: "lungi", bottomColor: "#5b5f78", hem: "#e8d9b8", brow: INK, stubble: true, forearm: "sleeve" },
};

// ───────── helpers ─────────
function blendEmotion(id: CharId, f: number, from: number) {
  const n = 7;
  const acc = { browY: 0, browAngle: 0, lid: 0, blush: 0 };
  for (let k = 0; k < n; k++) {
    const e = EMOTIONS[emotionAt(id, Math.max(from, f - k * 2))];
    acc.browY += e.browY / n;
    acc.browAngle += e.browAngle / n;
    acc.lid += e.lid / n;
    acc.blush += e.blush / n;
  }
  return acc;
}

const shade = (hex: string, amt: number) => {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
  const b = Math.max(0, Math.min(255, (n & 255) + amt));
  return `rgb(${r},${g},${b})`;
};

const Seg: React.FC<{ len: number; color: string }> = ({ len, color }) => (
  <rect x={-6.5} y={-6} width={13} height={len + 8} rx={6.5} fill={color} stroke={INK} strokeWidth={4} />
);

const ArmShape: React.FC<{ side: "L" | "R"; arm: Arm; look: Look }> = ({ side, arm, look }) => {
  const s = side === "L" ? -1 : 1;
  return (
    <g transform={`translate(${s * 50},-287) rotate(${-s * arm.a})`}>
      <g transform={`translate(0,${UPPER}) rotate(${-s * arm.b})`}>
        <Seg len={FORE} color={look.forearm === "skin" ? look.skin : look.top} />
        <circle cy={FORE + 2} r={11.5} fill={look.skin} stroke={INK} strokeWidth={4} />
        {look.scar && side === "L" && (
          <path d={`M -5,${FORE - 14} q 6,-4 10,2 q 2,8 -4,10 q -8,2 -6,-12 Z`} fill="#b9525a" stroke={INK} strokeWidth={1.8} />
        )}
      </g>
      <Seg len={UPPER} color={look.top} />
    </g>
  );
};

// ───────── face ─────────
const Eye: React.FC<{ id: CharId; side: -1 | 1; look: Look; lid: number; px: number; py: number }> = ({ id, side, look, lid, px, py }) => {
  const rx = 19;
  const ry = 22;
  const L = Math.max(-0.2, Math.min(1, lid));
  const lidY = -ry + 2 * ry * L;
  const clip = `eye-${id}-${side}`;
  return (
    <g transform={`translate(${side * 40},-2)`}>
      <clipPath id={clip}>
        <ellipse rx={rx} ry={ry} />
      </clipPath>
      <ellipse rx={rx} ry={ry} fill="#fffdf6" />
      <g clipPath={`url(#${clip})`}>
        <circle cx={px} cy={py} r={11.5} fill={INK} />
        <circle cx={px + 3.5} cy={py - 4.5} r={3.6} fill="#fff" />
        {L > 0.01 && <rect x={-rx - 3} y={-ry - 3} width={rx * 2 + 6} height={lidY + ry + 3} fill={look.skin} />}
      </g>
      <ellipse rx={rx} ry={ry} fill="none" stroke={INK} strokeWidth={4} />
      {L > 0.04 && <path d={`M ${-rx},${lidY} Q 0,${lidY + 3} ${rx},${lidY}`} stroke={INK} strokeWidth={4} fill="none" />}
      {look.lashes && <path d={`M ${side * 16},-15 l ${side * 10},-8 M ${side * 19},-8 l ${side * 10},-3`} stroke={INK} strokeWidth={3.5} strokeLinecap="round" />}
      {look.glasses && <circle r={29} fill="rgba(255,255,255,0.18)" stroke={INK} strokeWidth={3.5} />}
    </g>
  );
};

const Mouth: React.FC<{ shape: string; speaking: boolean; rest: string }> = ({ shape, speaking, rest }) => {
  const dark = "#5a2330";
  const line = { stroke: INK, strokeWidth: 4.5, fill: "none", strokeLinecap: "round" as const };
  if (!speaking) {
    if (rest === "smile") return <path d="M -24,-2 Q 0,22 24,-2" {...line} />;
    if (rest === "frown") return <path d="M -17,9 Q 0,-5 17,9" {...line} />;
    if (rest === "o") return <ellipse rx={10} ry={13} fill={dark} stroke={INK} strokeWidth={4} />;
    return <path d="M -14,3 Q 0,6 14,3" {...line} />;
  }
  switch (shape) {
    case "A":
      return (
        <g>
          <ellipse rx={17} ry={15} fill={dark} stroke={INK} strokeWidth={4} />
          <ellipse cy={8} rx={10} ry={5} fill="#e0707f" />
        </g>
      );
    case "O":
      return <ellipse rx={10} ry={12} fill={dark} stroke={INK} strokeWidth={4} />;
    case "E":
      return <path d="M -22,0 Q 0,14 22,0 Q 0,-4 -22,0 Z" fill={dark} stroke={INK} strokeWidth={4} strokeLinejoin="round" />;
    case "teeth":
      return (
        <g>
          <path d="M -21,-2 Q 0,18 21,-2 Q 0,-6 -21,-2 Z" fill={dark} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <path d="M -15,-1 Q 0,-4 15,-1 L 13,4 Q 0,2 -13,4 Z" fill="#fffdf6" />
        </g>
      );
    default:
      return <path d="M -13,2 Q 0,8 13,2" {...line} />;
  }
};

const Head: React.FC<{ id: CharId; look: Look; f: number; from: number }> = ({ id, look, f, from }) => {
  const g = gazeAt(id, f);
  const em = blendEmotion(id, f, from);
  const emotion: Emotion = emotionAt(id, f);
  const rest = EMOTIONS[emotion].mouth;
  const tears = !!EMOTIONS[emotion].tears;
  const m = mouthAt(id, f);
  const blink = emotion === "sleep" ? 0 : blinkAt(id, f);
  const lid = em.lid + blink * (1 - em.lid);
  const env = speakEnv(id, f);
  const bow = activeAct(id, f)?.act === "bow" ? 1 : 0;

  const turn = g.headX * 0.9;
  const fx = turn * 30;
  const fy = g.headY * 10;
  const tilt =
    g.headX * 2.5 + noise2D(id + "t", f / 40, 0) * 1.8 +
    (emotion === "worried" || emotion === "sad" || emotion === "cry" ? 3 : emotion === "tired" ? -3 : 0) +
    Math.sin(f / 5.5) * 1.6 * env + (emotion === "cry" ? Math.sin(f / 3.1) * 1.6 : 0);
  const bob = Math.sin(f / 4.3) * 2.2 * env + bow * 14 + (emotion === "cry" ? Math.sin(f / 3.1) * 2 : 0);
  const px = g.eyeX * 8.5;
  const py = g.eyeY * 9;

  const RX = 104;
  const RY = 110;
  const holeCx = fx * 0.35;

  return (
    <g transform={`translate(${turn * 8},${-HEAD_CENTER + bob}) rotate(${tilt},0,100)`}>
      {look.hairBack && <circle cx={-92} cy={-98} r={38} fill={look.hairBack} stroke={INK} strokeWidth={SW} />}
      {(look.headwear === "hair" || look.headwear === "police" || look.headwear === "tupi") && (
        <g>
          <circle cx={-RX + 2} cy={10} r={19} fill={look.skin} stroke={INK} strokeWidth={SW} />
          <circle cx={RX - 2} cy={10} r={19} fill={look.skin} stroke={INK} strokeWidth={SW} />
          <path d={`M ${-RX},10 q 8,-2 10,8 M ${RX},10 q -8,-2 -10,8`} stroke={INK} strokeWidth={3} fill="none" />
        </g>
      )}

      <clipPath id={`head-${id}`}>
        <ellipse rx={RX} ry={RY} />
      </clipPath>
      <ellipse rx={RX} ry={RY} fill={look.skin} />
      <g clipPath={`url(#head-${id})`}>
        <ellipse rx={RX} ry={RY} fill={shade(look.skin, -34)} opacity={0.5} />
        <ellipse cx={15} cy={-8} rx={RX} ry={RY} fill={look.skin} />
      </g>
      <ellipse rx={RX} ry={RY} fill="none" stroke={INK} strokeWidth={SW} />

      <g transform={`translate(${fx},${fy})`}>
        <circle cx={-62} cy={38} r={20} fill={C.blush} opacity={em.blush} />
        <circle cx={62} cy={38} r={20} fill={C.blush} opacity={em.blush} />
        {look.wrinkles && (
          <g stroke={INK} strokeWidth={2.5} opacity={0.55} fill="none" strokeLinecap="round">
            <path d="M -48,-72 Q 0,-82 48,-72" />
            <path d="M -40,-62 Q 0,-70 40,-62" />
            <path d="M -66,-8 l -14,-6 M -66,2 l -16,2" />
            <path d="M 66,-8 l 14,-6 M 66,2 l 16,2" />
            <path d="M -34,60 q -6,12 0,24 M 34,60 q 6,12 0,24" />
          </g>
        )}
        {look.stubble && (
          <g fill={INK} opacity={0.32}>
            {Array.from({ length: 26 }).map((_, i) => (
              <circle key={i} cx={-50 + (i % 9) * 12.5 + ((i * 7) % 5)} cy={66 + Math.floor(i / 9) * 13 + ((i * 3) % 4)} r={1.8} />
            ))}
          </g>
        )}
        <Eye id={id} side={-1} look={look} lid={lid} px={px} py={py} />
        <Eye id={id} side={1} look={look} lid={lid} px={px} py={py} />
        {tears && (
          <g>
            <path d="M -50,24 q -4,28 -2,46 M 50,24 q 4,28 2,46" stroke="#8fb4e8" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.65} />
            {[0, 1, 2, 3].map((i) => {
              const t = ((f * 2.6 + i * 17) % 68) / 68;
              const sd = i % 2 ? 1 : -1;
              return <ellipse key={i} cx={sd * (48 + (i % 3) * 3)} cy={26 + t * 84} rx={4.5} ry={7} fill="#a9c8f2" stroke="#6f94cf" strokeWidth={1.5} opacity={(1 - t) * 0.95} />;
            })}
          </g>
        )}
        {look.glasses && <path d="M -11,-4 Q 0,-12 11,-4" stroke={INK} strokeWidth={3.5} fill="none" />}
        <g transform={`translate(-40,${-46 + em.browY}) rotate(${-em.browAngle})`}>
          <path d="M -19,2 Q 0,-8 19,0" stroke={look.brow} strokeWidth={7} fill="none" strokeLinecap="round" />
        </g>
        <g transform={`translate(40,${-46 + em.browY}) rotate(${em.browAngle})`}>
          <path d="M -19,0 Q 0,-8 19,2" stroke={look.brow} strokeWidth={7} fill="none" strokeLinecap="round" />
        </g>
        <path d={`M ${turn * 4},12 Q ${turn * 4 - 9},32 ${turn * 4 + 5},34`} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
        {look.beard && (
          <path d="M -58,52 Q -62,118 0,128 Q 62,118 58,52 Q 40,92 0,96 Q -40,92 -58,52 Z" fill="#cfc9d1" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        )}
        {look.moustache && (
          <path
            d="M -30,52 Q -14,40 0,48 Q 14,40 30,52 Q 14,58 0,53 Q -14,58 -30,52 Z"
            fill={look.beard ? "#cfc9d1" : look.cloth === "#6e7b4a" ? "#2b1d33" : look.cloth}
            stroke={INK}
            strokeWidth={3}
            strokeLinejoin="round"
          />
        )}
        <g transform="translate(0,66)">
          <Mouth shape={m.shape} speaking={m.speaking} rest={rest} />
        </g>
      </g>

      {look.headwear === "scarf" ? (
        <g>
          <path
            fillRule="evenodd"
            fill={look.cloth}
            stroke={INK}
            strokeWidth={SW}
            strokeLinejoin="round"
            d={`M -122,-6 C -134,-100 -70,-146 0,-146 C 70,-146 134,-100 122,-6 L 130,108 Q 104,142 56,132 L -56,132 Q -104,142 -130,108 Z
                M ${holeCx - 90},4 a 90,100 0 1,0 180,0 a 90,100 0 1,0 -180,0 Z`}
          />
          <path d="M -108,-76 Q -60,-120 -8,-126" stroke="#fff" strokeWidth={5} opacity={0.2} fill="none" strokeLinecap="round" />
          {look.hem === "#a14f63" && look.cloth.startsWith("#e") && (
            <path d="M -118,-30 C -126,-98 -66,-136 0,-136" stroke="#a14f63" strokeWidth={5} opacity={0.75} fill="none" strokeLinecap="round" />
          )}
        </g>
      ) : look.headwear === "police" ? (
        <g>
          <path d="M -98,-70 C -102,-160 102,-160 98,-70 Z" fill={look.cloth} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
          <path d="M -106,-72 Q 0,-48 106,-72 L 100,-58 Q 0,-34 -100,-58 Z" fill="#2b2f24" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <circle cx={0} cy={-100} r={11} fill="#f0c04a" stroke={INK} strokeWidth={3} />
          <path d="M -90,-92 Q 0,-108 90,-92" stroke="#2b2f24" strokeWidth={9} fill="none" />
        </g>
      ) : (
        <g>
          <path
            clipPath={`url(#head-${id})`}
            d="M -120,-20 C -124,-134 124,-134 120,-20 C 104,-66 70,-84 30,-72 C 6,-96 -40,-80 -64,-62 C -86,-50 -104,-38 -120,-20 Z"
            fill={look.cloth}
            stroke={INK}
            strokeWidth={SW}
            strokeLinejoin="round"
          />
          <path d="M -60,-100 Q -10,-122 40,-104" stroke="#fff" strokeWidth={5} opacity={0.28} fill="none" strokeLinecap="round" />
          {look.headwear === "tupi" && (
            <g>
              <path d="M -88,-62 C -92,-150 92,-150 88,-62 Q 0,-82 -88,-62 Z" fill="#fbf7ee" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
              <path d="M -76,-84 Q 0,-100 76,-84 M -62,-104 Q 0,-118 62,-104" stroke={INK} strokeWidth={2.5} opacity={0.4} fill="none" strokeDasharray="6 7" />
            </g>
          )}
        </g>
      )}
    </g>
  );
};

// ───────── props ─────────
const Phone: React.FC<{ x: number; y: number; rot: number; glow: boolean }> = ({ x, y, rot, glow }) => (
  <g transform={`translate(${x},${y}) rotate(${rot})`}>
    <rect x={-12} y={-34} width={24} height={44} rx={6} fill="#2b2f3e" stroke={INK} strokeWidth={3.5} />
    <rect x={-8} y={-29} width={16} height={32} rx={3} fill={glow ? "#bfe6ff" : "#46506a"} />
  </g>
);

const Umbrella: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x},${y})`}>
    <path d="M 0,6 L 0,-250" stroke={INK} strokeWidth={9} strokeLinecap="round" />
    <path d="M 0,-250 L 0,-262" stroke={INK} strokeWidth={5} />
    <path d="M -190,-246 Q -150,-380 0,-390 Q 150,-380 190,-246 Q 142,-268 96,-246 Q 48,-268 0,-246 Q -48,-268 -96,-246 Q -142,-268 -190,-246 Z" fill="#3b3558" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M 0,-390 L -96,-246 M 0,-390 L 96,-246" stroke={INK} strokeWidth={3} opacity={0.6} />
    <path d="M -150,-316 Q -90,-362 -20,-372" stroke="#fff" strokeWidth={5} opacity={0.22} fill="none" strokeLinecap="round" />
  </g>
);

const Bike: React.FC<{ x: number; f: number }> = ({ x, f }) => {
  const ph = x / 80;
  const Wheel: React.FC<{ cx: number }> = ({ cx }) => (
    <g transform={`translate(${cx},-78)`}>
      <circle r={78} fill="none" stroke={INK} strokeWidth={9} />
      <circle r={78} fill="none" stroke="#6a6a78" strokeWidth={4} />
      <g stroke={INK} strokeWidth={2} opacity={0.7}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <line key={i} x1={0} y1={0} x2={Math.cos(ph + (i * Math.PI) / 3) * 74} y2={Math.sin(ph + (i * Math.PI) / 3) * 74} />
        ))}
      </g>
      <circle r={7} fill={INK} />
    </g>
  );
  return (
    <g>
      <Wheel cx={-112} />
      <Wheel cx={112} />
      <path d="M -112,-78 L -34,-170 L 66,-170 L 0,-78 Z M -34,-170 L 0,-78 M 66,-170 L 112,-78 M 66,-170 L 82,-206" stroke={INK} strokeWidth={9} fill="none" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M -112,-78 L -34,-170 L 66,-170 L 0,-78 Z M 66,-170 L 112,-78" stroke="#c9553f" strokeWidth={4.5} fill="none" strokeLinejoin="round" />
      <path d="M 70,-208 L 100,-212" stroke={INK} strokeWidth={9} strokeLinecap="round" />
      <path d="M -52,-176 L -14,-176" stroke={INK} strokeWidth={12} strokeLinecap="round" />
      <circle cx={0} cy={-78} r={9} fill="#9a9aa6" stroke={INK} strokeWidth={3.5} />
      {void f}
    </g>
  );
};

const PedalLegs: React.FC<{ f: number; look: Look }> = ({ f, look }) => {
  const col = look.bottom === "trousers" ? look.bottomColor : look.skin;
  return (
    <g>
      {[0, 1].map((k) => {
        const a = f / 5 + k * Math.PI;
        const fx = Math.cos(a) * 24;
        const fy = -78 + Math.sin(a) * 24;
        const hx = -6 + k * 22;
        const hy = -160;
        const kx = (hx + fx) / 2 + 34;
        const ky = (hy + fy) / 2 - 6;
        return (
          <g key={k}>
            <path d={`M ${hx},${hy} L ${kx},${ky} L ${fx},${fy}`} stroke={INK} strokeWidth={19} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <path d={`M ${hx},${hy} L ${kx},${ky} L ${fx},${fy}`} stroke={col} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <ellipse cx={fx + 8} cy={fy + 5} rx={17} ry={8} fill={INK} />
          </g>
        );
      })}
    </g>
  );
};

// ───────── body ─────────
const Character: React.FC<{ id: CharId; frame: number }> = ({ id, frame: f }) => {
  const e = entryAt(f);
  const st = actorState(id, f, e);
  if (!st.visible) return null;
  const pl = e.place[id]!;
  const look = LOOKS[id];
  const pose = pl.pose ?? "stand";
  const bike = pl.prop === "bike";
  const arms0 = armsAt(id, f, !!look.cane);
  const arms: { L: Arm; R: Arm } = bike ? { L: { a: 40, b: -4 }, R: { a: 62, b: -12 } } : arms0;
  const seed = id.length * 7;
  const breathe = 1 + Math.sin(f / 21 + seed) * 0.013;
  const sway = (Math.sin(f / 67 + seed) * 3 + noise2D(id + "w", f / 50, 2) * 2) * (pose === "lie" ? 0.2 : 1);
  const stride = st.walk ? Math.sin(st.walk * 0.42) : 0;
  const bob = st.walk && !bike ? Math.abs(stride) * -7 : 0;

  const hL = handLocal("L", arms.L);
  const hR = handLocal("R", arms.R);
  const act = activeAct(id, f);
  const phoneUp = act && (act.act === "phoneEar" || act.act === "phoneHold") && act.w > 0.3;

  const isLungi = look.bottom === "lungi";
  const drop = pose === "sit" ? 92 : pose === "floor" ? 142 : 0;
  const hemY = bike ? -110 : pose === "sit" ? -38 : isLungi ? -48 : look.bottom === "coat" ? -46 : -52;
  const garTop = -162 + drop;
  const legsFill = look.bottom === "trousers" ? look.bottomColor : look.bottom === "shorts" ? look.skin : look.skin;

  let xf = `translate(${st.x},${st.y}) scale(${pl.flip ? -st.scale : st.scale},${st.scale})`;
  if (pose === "lie") xf += " translate(0,-150) rotate(-90) translate(0,150)";

  const renderArms = (
    <g>
      <ArmShape side="L" arm={arms.L} look={look} />
      <ArmShape side="R" arm={arms.R} look={look} />
    </g>
  );

  const garment = () => {
    if (pose === "floor") {
      return (
        <g>
          <ellipse cx={0} cy={-26} rx={112} ry={38} fill={look.bottomColor} stroke={INK} strokeWidth={SW} />
          <path d="M -90,-30 Q 0,-4 90,-30" stroke={INK} strokeWidth={3} fill="none" opacity={0.5} />
        </g>
      );
    }
    if (isLungi) {
      return (
        <g>
          <defs>
            <pattern id={`chk-${id}`} width={26} height={26} patternUnits="userSpaceOnUse">
              <rect width={26} height={26} fill={look.bottomColor} />
              <rect width={13} height={26} fill="#fff" opacity={0.2} />
              <rect width={26} height={13} fill="#fff" opacity={0.2} />
            </pattern>
          </defs>
          <path d={`M -50,${garTop} L 50,${garTop} L 62,${hemY} L -62,${hemY} Z`} fill={`url(#chk-${id})`} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
          <path d={`M -61,${hemY - 10} L 61,${hemY - 10} L 62,${hemY} L -62,${hemY} Z`} fill={look.hem} stroke={INK} strokeWidth={3} />
        </g>
      );
    }
    if (look.bottom === "trousers" || look.bottom === "shorts") {
      const endY = look.bottom === "shorts" ? -88 : -6;
      return (
        <g>
          {[-1, 1].map((s) => (
            <rect key={s} x={s * 24 - 17} y={garTop + 8} width={34} height={endY - garTop - 8} rx={8} fill={look.bottomColor} stroke={INK} strokeWidth={SW - 1} />
          ))}
          <path d={`M -50,${garTop} L 50,${garTop} L 46,${garTop + 40} L -46,${garTop + 40} Z`} fill={look.bottomColor} stroke={INK} strokeWidth={SW - 1} strokeLinejoin="round" />
          {look.badge && <rect x={-50} y={garTop - 2} width={100} height={12} fill="#1c1c1c" stroke={INK} strokeWidth={3} />}
          <path d={`M 0,${garTop + 10} V ${garTop + 40}`} stroke={INK} strokeWidth={3} opacity={0.5} />
        </g>
      );
    }
    return (
      <g>
        <path d={`M -50,${garTop} Q -76,${(garTop + hemY) / 2 - 8} -84,${hemY} L 84,${hemY} Q 76,${(garTop + hemY) / 2 - 8} 50,${garTop} Z`} fill={look.bottomColor} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        <path d={`M -83,${hemY - 10} L 83,${hemY - 10} L 84,${hemY} L -84,${hemY} Z`} fill={look.hem} stroke={INK} strokeWidth={3} />
        {look.bottom === "coat" && <path d={`M 0,${garTop + 6} V ${hemY - 10}`} stroke={INK} strokeWidth={3} opacity={0.5} />}
      </g>
    );
  };

  const upper = (
    <g transform={`translate(0,${drop})`}>
      {/* torso */}
      <g transform={`translate(0,-150) scale(1,${breathe}) translate(0,150)`}>
        <clipPath id={`torso-${id}`}>
          <path d="M -54,-285 Q 0,-308 54,-285 L 48,-148 L -48,-148 Z" />
        </clipPath>
        <path d="M -54,-285 Q 0,-308 54,-285 L 48,-148 L -48,-148 Z" fill={look.top} />
        <g clipPath={`url(#torso-${id})`}>
          <rect x={-60} y={-300} width={34} height={160} fill={shade(look.top, -30)} opacity={0.4} />
          {look.bottom === "saree" && <path d="M -54,-290 L -18,-290 L 56,-170 L 56,-140 L 10,-140 Z" fill={look.topLight} opacity={0.75} />}
          {look.bottom === "saree" && <path d="M -54,-290 L -18,-290 L 56,-170" stroke={look.hem} strokeWidth={7} fill="none" opacity={0.85} />}
          {look.bottom === "dress" && <path d="M -30,-290 L 30,-290 L 22,-250 L -22,-250 Z" fill={look.topLight} opacity={0.55} />}
          {(look.bottom === "lungi" || look.bottom === "trousers") && look.headwear !== "tupi" && (
            <g>
              <path d="M 0,-296 L 0,-148" stroke={INK} strokeWidth={3} opacity={0.5} />
              <circle cx={9} cy={-250} r={3} fill={INK} />
              <circle cx={9} cy={-214} r={3} fill={INK} />
              <circle cx={9} cy={-178} r={3} fill={INK} />
              {look.bottom === "trousers" && <path d="M -54,-262 H 54 M -54,-224 H 54 M -54,-186 H 54 M -20,-300 V -148 M 20,-300 V -148" stroke="#fff" strokeWidth={2.5} opacity={0.18} />}
            </g>
          )}
          {look.headwear === "tupi" && <path d="M -14,-298 L 0,-268 L 14,-298 M 0,-268 V -148" stroke={INK} strokeWidth={3} fill="none" opacity={0.5} />}
          {look.bottom === "coat" && <path d="M -22,-296 L 0,-250 L 22,-296 M 0,-250 V -148" stroke={INK} strokeWidth={3.5} fill="none" opacity={0.6} />}
          {look.bottom === "shorts" && <path d="M -22,-296 L 0,-272 L 22,-296" stroke={INK} strokeWidth={3} fill="none" opacity={0.6} />}
        </g>
        <path d="M -54,-285 Q 0,-308 54,-285 L 48,-148 L -48,-148 Z" fill="none" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        {look.badge && (
          <g>
            <circle cx={-26} cy={-252} r={8} fill="#f0c04a" stroke={INK} strokeWidth={2.5} />
            <rect x={14} y={-262} width={22} height={9} fill="#e8e0c0" stroke={INK} strokeWidth={2} />
          </g>
        )}
        {look.steth && <path d="M -20,-300 Q -34,-230 0,-214 Q 34,-230 20,-300" stroke={INK} strokeWidth={5} fill="none" />}
        {look.steth && <circle cx={0} cy={-210} r={9} fill="#9a9aa6" stroke={INK} strokeWidth={3} />}
        {look.gamcha && (
          <g transform="translate(-44,-292) rotate(6)">
            <path d="M -14,-4 L 18,-4 L 24,92 L -14,92 Z" fill="#d9503f" stroke={INK} strokeWidth={4} />
            <path d="M -13,18 H 20 M -13,40 H 22 M -13,62 H 23 M -2,-4 V 92 M 10,-4 V 92" stroke="#fff3df" strokeWidth={3} opacity={0.8} />
          </g>
        )}
      </g>
      {/* neck */}
      <rect x={-15} y={-312} width={30} height={30} fill={look.skin} stroke={INK} strokeWidth={4} />
      <rect x={-11} y={-314} width={22} height={10} fill={look.skin} />
      {renderArms}
      <Head id={id} look={look} f={f} from={e.from} />
      {/* props that live in the hands */}
      {phoneUp && <Phone x={hR.x + (act!.act === "phoneEar" ? 4 : 0)} y={hR.y - 8} rot={act!.act === "phoneEar" ? -10 : 8} glow={act!.act === "phoneHold"} />}
      {act?.act === "notebook" && act.w > 0.3 && (
        <g transform="translate(0,-205) rotate(-2)">
          <rect x={-46} y={-30} width={92} height={62} rx={6} fill="#fffaf0" stroke={INK} strokeWidth={4} />
          <path d="M 0,-30 V 32 M -34,-14 H -8 M -34,0 H -8 M -34,14 H -8 M 8,-14 H 34 M 8,0 H 34 M 8,14 H 34" stroke={INK} strokeWidth={2.5} opacity={0.5} />
          <circle cx={-34} cy={20} r={11.5} fill={look.skin} stroke={INK} strokeWidth={3} />
          <circle cx={34} cy={20} r={11.5} fill={look.skin} stroke={INK} strokeWidth={3} />
        </g>
      )}
      {pl.prop === "bag" && (
        <g transform={`translate(${hL.x},${hL.y})`}>
          <path d="M -14,-6 Q 0,-40 14,-6" stroke={INK} strokeWidth={5} fill="none" />
          <rect x={-26} y={-4} width={52} height={46} rx={9} fill="#8a6a3c" stroke={INK} strokeWidth={4} />
          <path d="M -26,14 H 26" stroke={INK} strokeWidth={3} opacity={0.5} />
        </g>
      )}
      {pl.prop === "umbrella" && <Umbrella x={hR.x} y={hR.y - 10} />}
      {pl.prop === "torch" && (
        <g transform={`translate(${hR.x},${hR.y}) rotate(-30)`}>
          <path d="M 0,10 L -150,260 L 90,260 Z" fill="#fff0b0" opacity={0.2 + Math.sin(f / 9) * 0.03} />
          <rect x={-8} y={-26} width={16} height={40} rx={4} fill="#d9503f" stroke={INK} strokeWidth={3.5} />
          <rect x={-11} y={10} width={22} height={9} rx={3} fill="#e8e0c0" stroke={INK} strokeWidth={3} />
        </g>
      )}
    </g>
  );

  return (
    <g transform={xf}>
      <ellipse cx={0} cy={6} rx={bike ? 150 : 92} ry={15} fill={C.shadow} />
      <g transform={`translate(${sway},${bob})`}>
        {bike && <Bike x={st.x} f={f} />}
        {/* legs + shoes */}
        {bike ? (
          <PedalLegs f={f} look={look} />
        ) : (
          [-1, 1].map((s) => {
            const swing = stride * 18 * s;
            const lift = st.walk ? Math.max(0, stride * s) * 12 : 0;
            return (
              <g key={s} transform={`translate(${s * 24 + swing},${-lift})`}>
                <rect x={-6} y={pose === "floor" ? -30 : -70} width={12} height={pose === "floor" ? 24 : 64} rx={5} fill={legsFill} stroke={INK} strokeWidth={4} />
                <path d="M -17,-4 Q -17,-17 -2,-15 Q 14,-14 19,-5 Q 20,3 12,3 L -13,3 Q -18,3 -17,-4 Z" fill={look.shoe ?? INK} />
              </g>
            );
          })
        )}

        {look.cane && (
          <g>
            <path d={`M ${hL.x},${hL.y + drop} L ${hL.x - 6},0`} stroke={INK} strokeWidth={11} strokeLinecap="round" />
            <path d={`M ${hL.x},${hL.y + drop} L ${hL.x - 6},0`} stroke="#b07a45" strokeWidth={5} strokeLinecap="round" />
          </g>
        )}

        {garment()}
        {upper}
        {pose === "lie" && (
          <g>
            <path d="M -64,-176 Q 0,-190 64,-176 L 74,18 L -74,18 Z" fill={e.set === "hospital" ? "#e6eef0" : e.set === "bedroom" ? "#8fa0c8" : "#b98a8a"} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
            <path d="M -60,-150 Q 0,-164 60,-150 M -62,-100 Q 0,-112 62,-100" stroke={INK} strokeWidth={3} fill="none" opacity={0.35} />
            <path d="M -50,-168 Q -54,-60 -60,6" stroke="#fff" strokeWidth={5} opacity={0.35} fill="none" strokeLinecap="round" />
          </g>
        )}

        {/* rain water dripping off wet people (road scenes) */}
        {e.set === "road" && !bike && pl.prop !== "umbrella" &&
          [0, 1, 2].map((i) => {
            const t = ((f * 2.4 + i * 23) % 70) / 70;
            return <ellipse key={i} cx={-40 + i * 38} cy={hemY + 8 + t * 56} rx={3.5} ry={5.5} fill="#8fb4e8" opacity={(1 - t) * 0.9} />;
          })}
      </g>
    </g>
  );
};

export default Character;
export { speakEnv };
