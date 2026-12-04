// ───────────── STYLE TOKENS (Chhaya-Cut) ─────────────
export const W = 1920;
export const H = 1080;
export const FPS = 30;

export const C = {
  ink: "#2b1d33", // aubergine ink – the ONLY outline colour
  inkSoft: "rgba(43,29,51,0.55)",
  wall: "#ecdfcc",
  wallShade: "#dccbb2",
  floor: "#b98a5c",
  floorDark: "#9a6f46",
  night: "#27345a",
  nightDeep: "#18203d",
  lamp: "#ffc97a",
  paper: "#fffaf0",
  shadow: "rgba(110,52,72,0.16)",
  blush: "#e8788a",
  teal: "#2f7f7a",
  mustard: "#e3a83b",
  plum: "#a14f63",
  sage: "#7f9a55",
  rose: "#d9503f",
};

export type Emotion = "neutral" | "happy" | "worried" | "grumpy" | "surprised" | "tired" | "sad" | "cry" | "shock" | "sleep";
export type MouthShape = "closed" | "A" | "O" | "E" | "teeth";

export const EMOTIONS: Record<
  Emotion,
  { browY: number; browAngle: number; lid: number; mouth: "smile" | "frown" | "flat" | "o"; blush: number; tears?: boolean }
> = {
  neutral: { browY: 0, browAngle: 0, lid: 0.05, mouth: "flat", blush: 0.25 },
  happy: { browY: -5, browAngle: 7, lid: 0.18, mouth: "smile", blush: 0.5 },
  worried: { browY: -7, browAngle: 15, lid: 0.12, mouth: "frown", blush: 0.2 },
  grumpy: { browY: 3, browAngle: -13, lid: 0.32, mouth: "frown", blush: 0.15 },
  surprised: { browY: -16, browAngle: 2, lid: -0.15, mouth: "o", blush: 0.3 },
  tired: { browY: 0, browAngle: 9, lid: 0.45, mouth: "flat", blush: 0.2 },
  sad: { browY: -3, browAngle: 19, lid: 0.3, mouth: "frown", blush: 0.12 },
  cry: { browY: -2, browAngle: 24, lid: 0.42, mouth: "frown", blush: 0.35, tears: true },
  shock: { browY: -18, browAngle: 6, lid: -0.18, mouth: "o", blush: 0.08 },
  sleep: { browY: 2, browAngle: 4, lid: 1, mouth: "flat", blush: 0.3 },
};
