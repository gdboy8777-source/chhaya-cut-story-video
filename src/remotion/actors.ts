import { interpolate, Easing, random } from "remotion";
import { noise2D } from "@remotion/noise";
import { CharId, Pt, SETS } from "./story";
import { ENTRY_LIST, Entry, IMPACT_FRAME, LEAD, LINES, entryAt, lineAt, posAt } from "./director";
import { ENV } from "./envelope";
import { Emotion, MouthShape } from "./theme";
import type { Act } from "./story";

export const HEAD_CENTER = 405; // head centre above the feet (local units)

// ─────────── position / visibility ───────────
export type ActorState = { x: number; y: number; scale: number; visible: boolean; walk: number };

export function actorState(id: CharId, f: number, e: Entry = entryAt(f)): ActorState {
  const p = posAt(e, id, f);
  if (!p) return { x: 0, y: 0, scale: 1, visible: false, walk: 0 };
  return { x: p.x, y: p.y, scale: p.s, visible: p.visible, walk: p.walk };
}

export function headPos(id: CharId, f: number, e: Entry = entryAt(f)): Pt {
  const s = actorState(id, f, e);
  return { x: s.x, y: s.y - HEAD_CENTER * s.scale };
}
export function headTopPos(id: CharId, f: number, e: Entry = entryAt(f)): Pt {
  const s = actorState(id, f, e);
  return { x: s.x, y: s.y - 548 * s.scale };
}

// ─────────── emotion ───────────
export function emotionAt(id: CharId, f: number): Emotion {
  const e = entryAt(f);
  let em: Emotion = e.emo?.[id] ?? "neutral";
  for (const k of e.emoKeys) if (k.who === id && f >= k.f) em = k.e;
  return em;
}

// ─────────── eye contact / gaze ───────────
function resolve(e: Entry, id: CharId, target: string | null | undefined, f: number): Pt {
  const me = headPos(id, f, e);
  if (!target) return { x: me.x, y: me.y };
  if (target === "floor") return { x: me.x + 40, y: me.y + 420 };
  if (target !== id && e.place[target as CharId]) {
    const s = actorState(target as CharId, f, e);
    if (s.visible) return headPos(target as CharId, f, e);
  }
  const pt = SETS[e.set].points[target];
  if (pt) return pt;
  return { x: me.x, y: me.y };
}

function nearest(e: Entry, id: CharId): string | undefined {
  const me = e.place[id];
  if (!me) return undefined;
  let best: string | undefined;
  let bd = 1e9;
  for (const o of e.who) {
    if (o === id) continue;
    const d = Math.abs(e.place[o]!.x - me.x);
    if (d < bd) { bd = d; best = o; }
  }
  return best;
}

function aside(id: CharId, f: number, seed: number, up: boolean, e: Entry): Pt {
  const me = headPos(id, f, e);
  const dir = random(`${id}-dir-${seed}`) > 0.5 ? 1 : -1;
  return up ? { x: me.x + dir * 260, y: me.y - 190 } : { x: me.x + dir * 380, y: me.y + 110 };
}

function rawTarget(id: CharId, f: number): Pt {
  const e = entryAt(f);
  for (const o of e.gaze) if (o.who === id && f >= o.from && f < o.to) return resolve(e, id, o.target, f);
  for (const a of e.acts) if (a.who === id && a.act === "bow" && f >= a.from && f < a.to) return resolve(e, id, "floor", f);
  const def = e.target?.[id] ?? nearest(e, id);
  const li = lineAt(f);
  const L = li >= 0 ? LINES[li] : null;
  // speaking → look at the person you talk to (with natural thinking-glances)
  if (L && L.dialog && L.spk === id) {
    const t = f - L.start;
    if (t < 9) return aside(id, f, L.start, true, e);
    const beat = Math.floor(f / 46);
    if (f % 46 < 8 && beat % 3 === 1 && L.end - f > 14) return aside(id, f, beat, false, e);
    return resolve(e, id, L.to ?? def, f);
  }
  // listening → eyes go to the speaker slightly BEFORE they start (people anticipate)
  const near = Math.min(LINES.length - 1, Math.max(0, li >= 0 ? li : lineNext(f)));
  const O = LINES[near];
  if (O && O.dialog && O.spk !== id && O.spk && e.place[O.spk] && f >= O.start - 7 && f <= O.end + 6 && e.who.length > 1) {
    const beat = Math.floor(f / 52);
    const phase = (f + Math.floor(random(id) * 30)) % 52;
    if (phase < 9 && beat % 3 === 2 && f - O.start > 20 && O.end - f > 20) return aside(id, f, beat + 50, false, e);
    return resolve(e, id, O.spk, f);
  }
  // idle / narration
  const phase = (f + Math.floor(random(id + "i") * 60)) % 118;
  if (e.who.length > 1 && phase < 12) return aside(id, f, Math.floor(f / 118), phase < 6, e);
  return resolve(e, id, def, f);
}

function lineNext(f: number): number {
  const li = lineAt(f + 7);
  return li;
}

function smoothTarget(id: CharId, f: number, n: number): Pt {
  let sx = 0, sy = 0;
  const lo = entryAt(f).from;
  for (let k = 0; k < n; k++) {
    const p = rawTarget(id, Math.max(lo, f - k));
    sx += p.x; sy += p.y;
  }
  return { x: sx / n, y: sy / n };
}

export type Gaze = { eyeX: number; eyeY: number; headX: number; headY: number; target: Pt };
export function gazeAt(id: CharId, f: number): Gaze {
  const me = headPos(id, f);
  const eye = smoothTarget(id, f, 4);
  const head = smoothTarget(id, f, 15);
  const norm = (p: Pt) => ({
    x: (p.x - me.x) / (Math.abs(p.x - me.x) + 240),
    y: (p.y - me.y) / (Math.abs(p.y - me.y) + 240),
  });
  const a = norm(eye);
  const h = norm(head);
  const sx = (random(`${id}sx${Math.floor(f / 17)}`) - 0.5) * 0.12;
  const sy = (random(`${id}sy${Math.floor(f / 23)}`) - 0.5) * 0.1;
  return { eyeX: a.x + sx, eyeY: a.y + sy, headX: h.x, headY: h.y, target: eye };
}

// ─────────── blink ───────────
export function blinkAt(id: CharId, f: number): number {
  const P = 104;
  const k = Math.floor(f / P);
  const start = k * P + Math.floor(random(`${id}b${k}`) * 80);
  const d = f - start;
  if (d >= 0 && d < 6) return 1 - Math.abs(d - 2.5) / 3;
  return 0;
}

// ─────────── mouth: driven by the REAL loudness of the narration audio ───────────
export const envAt = (f: number) => {
  const i = f - LEAD;
  if (i < 0 || i >= ENV.length) return 0;
  return ENV.charCodeAt(i) - 48;
};

export function isSpeaking(id: CharId, f: number): boolean {
  const li = lineAt(f);
  return li >= 0 && LINES[li].dialog && LINES[li].spk === id && !LINES[li].msg;
}

export function mouthAt(id: CharId, f: number): { shape: MouthShape; speaking: boolean } {
  if (!isSpeaking(id, f)) return { shape: "closed", speaking: false };
  const a = Math.max(envAt(f), envAt(f - 1) * 0.8, envAt(f + 1) * 0.8);
  if (a < 2) return { shape: "closed", speaking: true };
  const r = random(`${id}m${Math.floor(f / 2)}`);
  if (a >= 7) return { shape: r < 0.3 ? "teeth" : "A", speaking: true };
  if (a >= 5) return { shape: r < 0.5 ? "A" : r < 0.8 ? "E" : "teeth", speaking: true };
  if (a >= 3) return { shape: r < 0.5 ? "O" : "E", speaking: true };
  return { shape: "O", speaking: true };
}

// ─────────── body language ───────────
export type Arm = { a: number; b: number };
export type Arms = { L: Arm; R: Arm };
export const SHOULDER = { x: 50, y: -287 };
export const UPPER = 72;
export const FORE = 66;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mixArm = (x: Arm, y: Arm, t: number): Arm => ({ a: lerp(x.a, y.a, t), b: lerp(x.b, y.b, t) });

export function speakEnv(id: CharId, f: number): number {
  let best = 0;
  const li = lineAt(f);
  for (let q = Math.max(0, li - 1); q <= Math.min(LINES.length - 1, Math.max(li, 0) + 1); q++) {
    const l = LINES[q];
    if (l.dialog && l.spk === id && f >= l.start - 4 && f <= l.end + 8) {
      best = Math.max(best, Math.min(1, (f - (l.start - 4)) / 8, (l.end + 8 - f) / 10));
    }
  }
  return best;
}

const ACT_POSE: Record<Act, Partial<Arms>> = {
  phoneEar: { R: { a: 138, b: 28 } },
  phoneHold: { R: { a: 35, b: -75 } },
  face: { L: { a: 100, b: 115 }, R: { a: 100, b: 115 } },
  point: { R: { a: 78, b: 6 } },
  notebook: { L: { a: 40, b: -95 }, R: { a: 40, b: -95 } },
  hug: { L: { a: 25, b: -70 }, R: { a: 25, b: -70 } },
  bow: {},
  pocket: { R: { a: 18, b: -30 } },
};

export function activeAct(id: CharId, f: number): { act: Act; w: number } | null {
  const e = entryAt(f);
  let best: { act: Act; w: number } | null = null;
  for (const a of e.acts) {
    if (a.who !== id || f < a.from || f > a.to) continue;
    const w = Math.min(1, (f - a.from) / 9, (a.to - f) / 9 + 0.0001);
    if (!best || w >= best.w) best = { act: a.act, w: Math.max(0, w) };
  }
  return best;
}

export function armsAt(id: CharId, f: number, hasCane = false): Arms {
  const env = speakEnv(id, f);
  const n1 = noise2D(id + "a1", f / 14, 0);
  const n2 = noise2D(id + "a2", f / 11, 3);
  const rest: Arms = { L: { a: 7, b: 3 }, R: { a: 7, b: 3 } };
  const talk: Arms = { L: { a: 10 + n2 * 4, b: 8 }, R: { a: 22 + n1 * 10, b: 62 + n2 * 38 } };
  let L = mixArm(rest.L, talk.L, env);
  let R = mixArm(rest.R, talk.R, env);
  if (hasCane) {
    L = { a: 22, b: 2 };
    R = mixArm({ a: 8, b: 4 }, { a: 28 + n1 * 8, b: 70 + n2 * 30 }, env);
  }
  const act = activeAct(id, f);
  if (act) {
    const pose = ACT_POSE[act.act];
    const t = act.w * act.w * (3 - 2 * act.w);
    const shake = act.act === "face" ? Math.sin(f / 2.2) * 2.5 : 0;
    if (pose.L) L = mixArm(L, { a: pose.L.a + shake, b: pose.L.b }, t);
    if (pose.R) R = mixArm(R, { a: pose.R.a + shake, b: pose.R.b }, t);
  }
  return { L, R };
}

export function handLocal(side: "L" | "R", arm: Arm): Pt {
  const s = side === "L" ? -1 : 1;
  const t1 = (arm.a * Math.PI) / 180;
  const t2 = ((arm.a + arm.b) * Math.PI) / 180;
  const ex = s * SHOULDER.x + s * Math.sin(t1) * UPPER;
  const ey = SHOULDER.y + Math.cos(t1) * UPPER;
  return { x: ex + s * Math.sin(t2) * FORE, y: ey + Math.cos(t2) * FORE };
}

// ─────────── handheld camera ───────────
export function handheld(f: number, intensity: number) {
  const t = f / 30;
  const i = intensity;
  const dx = (noise2D("hx", t * 0.55, 0) * 11 + noise2D("hx2", t * 1.9, 5) * 4.5) * i;
  const dy = (noise2D("hy", t * 0.6, 1) * 9 + noise2D("hy2", t * 2.3, 7) * 3.5) * i;
  const rot = (noise2D("hr", t * 0.45, 2) * 0.55 + noise2D("hr2", t * 1.7, 9) * 0.18) * i;
  const zoom = 1 + (noise2D("hz", t * 0.35, 3) * 0.006 + Math.sin(t * 1.3) * 0.0025) * i;
  // impulse when the truck hits – the operator flinches
  const hit = f - IMPACT_FRAME;
  let kx = 0, ky = 0, kr = 0;
  if (hit >= 0 && hit < 40) {
    const d = Math.exp(-hit / 8) * Math.sin(hit * 1.9) * i * 2.2;
    kx = d * 14; ky = d * 9; kr = d * 0.7;
  }
  return { dx: dx + kx, dy: dy + ky, rot: rot + kr, zoom };
}

export const ENTRY_COUNT = ENTRY_LIST.length;
export { interpolate, Easing };
