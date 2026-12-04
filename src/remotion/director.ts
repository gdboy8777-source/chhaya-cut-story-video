// ───────────── DIRECTOR (pure functions, no React / remotion imports) ─────────────
// Turns the aligned narration + story data into frame-accurate shots, camera keys, bubbles, sfx timeline.
import { PARAS } from "./timing";
import {
  ACTS, AMB_DEFAULT, CharId, EMO, ENTRIES, EntryIn, FOC, GAZE, INS, Ins, MOVES, Place, SETS, SFX, SPK, MSG_PARAS, Act,
} from "./story";
import type { Emotion } from "./theme";

export const FPS = 30;
export const LEAD = 45; // 1.5 s of room tone before the narrator starts
export const TAIL = 120;

export const PF = PARAS.map((p) => ({ s: Math.round(p.s * FPS) + LEAD, e: Math.round(p.e * FPS) + LEAD }));
export const DURATION = PF[PF.length - 1].e + TAIL;

export const IMPACT_FRAME = Math.round(PF[114].s + 0.8 * (PF[114].e - PF[114].s));

// ───────── lines ─────────
export type Line = {
  i: number; text: string; start: number; end: number;
  spk: CharId | null; to: CharId | null; dialog: boolean; msg: boolean;
};
export const LINES: Line[] = PARAS.map((p, i) => {
  const sp = SPK[i];
  const text = p.t.replace(/\*\*/g, "").replace(/[“”]/g, "").trim();
  return { i, text, start: PF[i].s, end: PF[i].e, spk: sp ? sp[0] : null, to: sp ? sp[1] : null, dialog: !!sp, msg: MSG_PARAS.includes(i) };
});

/** paragraph active at frame f (−1 in pauses) */
const LINE_AT = new Int16Array(DURATION + 2).fill(-1);
PF.forEach((p, i) => { for (let f = p.s; f <= p.e && f < LINE_AT.length; f++) LINE_AT[f] = i; });
export const lineAt = (f: number) => (f < 0 || f >= LINE_AT.length ? -1 : LINE_AT[f]);

/** nearest paragraph (during pauses: the next one if it starts within `ahead` frames, otherwise the previous) */
export function paraNear(f: number): number {
  let lo = 0, hi = PF.length - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (PF[m].s <= f) lo = m; else hi = m - 1; }
  return lo;
}

// ───────── bubbles ─────────
export const bubbleBox = (text: string) => {
  const chars = [...text].length;
  const w = Math.max(320, Math.min(900, chars * 29 + 110));
  const lines = Math.ceil((chars * 27) / (w - 80));
  return { w, h: lines * 64 + 48, lines };
};

// ───────── entries (shots) ─────────
export type ActorPlace = Required<Pick<Place, "x" | "y" | "s">> & Place;
export type Entry = EntryIn & {
  k: number; from: number; to: number; pEnd: number;
  place: Partial<Record<CharId, ActorPlace>>;
  emoKeys: { f: number; who: CharId; e: Emotion }[];
  acts: { from: number; to: number; who: CharId; act: Act }[];
  gaze: { from: number; to: number; who: CharId; target: string }[];
  moves: { from: number; to: number; who: CharId; x0: number; x1: number; y0?: number; y1?: number }[];
  amb: [string, number][];
  cams: CamKey[];
};
export type CamKey = { f: number; cx: number; cy: number; z: number };

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const ENTRY_LIST: Entry[] = ENTRIES.map((e, k) => {
  const next = ENTRIES[k + 1];
  const pEnd = next ? next.p : PARAS.length;
  const from = k === 0 ? 0 : Math.floor((PF[e.p - 1].e + PF[e.p].s) / 2);
  const to = next ? Math.floor((PF[next.p - 1].e + PF[next.p].s) / 2) : DURATION;
  const set = SETS[e.set];
  const place: Entry["place"] = {};
  for (const id of e.who) {
    const base = set.cast[id] ?? { x: 960 };
    const o = e.at?.[id] ?? {};
    place[id] = { y: 935, s: 0.97, ...base, ...o } as ActorPlace;
  }
  const inR = (p: number) => p >= e.p && p < pEnd;
  const emoKeys = EMO.filter(([p, w]) => inR(p) && e.who.includes(w)).map(([p, who, em]) => ({ f: PF[p].s - 5, who, e: em }));
  const acts = ACTS.filter(([a, b, w]) => e.who.includes(w) && b >= e.p && a < pEnd).map(([a, b, who, act]) => ({ from: PF[a].s - 8, to: PF[b].e + 6, who, act }));
  const gaze = GAZE.filter(([a, b, w]) => e.who.includes(w) && b >= e.p && a < pEnd).map(([a, b, who, target]) => ({ from: PF[a].s - 6, to: PF[b].e + 4, who, target }));
  const moves = MOVES.filter(([a, b, w]) => e.who.includes(w) && b >= e.p && a < pEnd).map(([a, b, who, x0, x1, y0, y1]) => {
    const bike = e.set === "road" && who === "choto";
    return { from: bike ? from + 6 : PF[a].s - 6, to: bike ? Math.round(PF[114].s + 0.8 * (PF[114].e - PF[114].s)) : PF[b].e - 4, who, x0, x1, y0, y1 };
  });
  const amb = e.amb ?? AMB_DEFAULT[`${set.bg}:${e.tod}`] ?? [];
  return { ...e, k, from, to, pEnd, place, emoKeys, acts, gaze, moves, amb, cams: [] };
});

export const entryAt = (f: number): Entry => {
  let lo = 0, hi = ENTRY_LIST.length - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (ENTRY_LIST[m].from <= f) lo = m; else hi = m - 1; }
  return ENTRY_LIST[lo];
};

/** x position of an actor at frame f inside its entry (walk moves) */
export function posAt(e: Entry, id: CharId, f: number): { x: number; y: number; s: number; walk: number; visible: boolean } | null {
  const pl = e.place[id];
  if (!pl) return null;
  const mv = e.moves.find((m) => m.who === id);
  if (!mv) return { x: pl.x, y: pl.y, s: pl.s, walk: 0, visible: true };
  const t = clamp((f - mv.from) / Math.max(1, mv.to - mv.from), 0, 1);
  const te = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; // ease in-out
  const x = lerp(mv.x0, mv.x1, t < 1 && t > 0 ? te * 0.6 + t * 0.4 : t);
  const y = mv.y0 !== undefined && mv.y1 !== undefined ? lerp(mv.y0, mv.y1, t) : pl.y;
  const moving = t > 0 && t < 1 && Math.abs(mv.x1 - mv.x0) > 4;
  // actors whose movement has not started stay out of frame at x0 (e.g. walking in from the door)
  const s = mv.y0 !== undefined && mv.y1 !== undefined && mv.y0 !== mv.y1 ? pl.s * lerp(0.84, 1, t) : pl.s;
  const gone = e.set === "road" && id === "choto" && f >= IMPACT_FRAME;
  return { x, y, s, walk: moving ? f - mv.from : 0, visible: !gone };
}

// ───────── camera ─────────
const headTop = (pl: ActorPlace) => pl.y - 548 * pl.s;
const headC = (pl: ActorPlace) => pl.y - 405 * pl.s;

function shotFor(e: Entry, p: number): CamKey {
  const set = SETS[e.set];
  const line = LINES[p];
  const ids = e.who;
  const cx0 = ids.length ? ids.reduce((a, id) => a + e.place[id]!.x, 0) / ids.length : 960;
  const base = e.cam ?? set.cam;
  // dialogue → close on the speaker (headroom sized for the bubble)
  if (line.dialog && line.spk && e.place[line.spk] && !line.msg) {
    const pl = e.place[line.spk]!;
    const { h } = bubbleBox(line.text);
    const z = h > 250 ? 1.12 : h > 170 ? 1.22 : 1.3;
    const toPl = line.to ? e.place[line.to] : undefined;
    const dir = toPl ? Math.sign(toPl.x - pl.x) : 0;
    const cx = pl.x + dir * (toPl ? Math.min(170, Math.abs(toPl.x - pl.x) * 0.3) : 0);
    const cy = headTop(pl) + (540 - h) / z;
    return { f: 0, cx, cy, z };
  }
  const foc = FOC.filter(([q]) => q <= p && q >= e.p).pop()?.[1];
  const wasFocusedHere = foc !== undefined && FOC.some(([q]) => q === p);
  if (wasFocusedHere && foc) {
    const id = foc as CharId;
    if (e.place[id]) {
      const pl = e.place[id]!;
      const groupPull = lerp(pl.x, cx0, 0.3);
      return { f: 0, cx: groupPull, cy: headC(pl) + 150, z: ids.length > 1 ? 1.2 : 1.14 };
    }
    const pt = set.points[foc];
    if (pt) return { f: 0, cx: pt.x, cy: pt.y, z: 1.28 };
  }
  return { f: 0, cx: base.cx, cy: base.cy, z: base.z };
}

for (const e of ENTRY_LIST) {
  const keys: CamKey[] = [];
  for (let p = e.p; p < e.pEnd; p++) {
    const sh = shotFor(e, p);
    const dir = p % 2 ? 1 : -1;
    const a = Math.max(e.from, PF[p].s - 14);
    const b = Math.min(e.to - 1, PF[p].e + 8);
    if (p === e.p) keys.push({ ...sh, f: e.from });
    if (a > keys[keys.length - 1].f) keys.push({ ...sh, f: a });
    keys.push({ f: Math.max(b, keys[keys.length - 1].f + 1), cx: sh.cx + dir * 22, cy: sh.cy, z: sh.z * 1.045 });
  }
  e.cams = keys;
}

// ───────── inserts ─────────
export type InsWin = Ins & { from: number; to: number };
export const INS_WINS: InsWin[] = INS.map((n) => ({
  ...n,
  from: Math.round(PF[n.p0].s + (n.a ?? 0) * (PF[n.p0].e - PF[n.p0].s)),
  to: Math.round(PF[n.p1].s + (n.b ?? 1) * (PF[n.p1].e - PF[n.p1].s)),
}));
export const insAt = (f: number) => INS_WINS.find((w) => f >= w.from && f < w.to);


// ───────── sfx timeline (used by tools/export_timeline.ts → mix_audio.py) ─────────
export function sfxTimeline() {
  const shots = SFX.map(([p, fr, name, vol]) => ({ t: (PF[p].s + fr * (PF[p].e - PF[p].s)) / FPS, name, vol }));
  const beds = ENTRY_LIST.flatMap((e) => e.amb.map(([name, vol]) => ({ t0: e.from / FPS, t1: e.to / FPS, name, vol })));
  return { narrationAt: LEAD / FPS, duration: DURATION / FPS, shots, beds };
}

export const THUNDER_F = SFX.filter((x) => x[2] === "thunder").map(([p, fr]) => Math.round(PF[p].s + fr * (PF[p].e - PF[p].s)));
export const actorY = (id: CharId, f: number, e: Entry) => posAt(e, id, f)?.y ?? 0;
