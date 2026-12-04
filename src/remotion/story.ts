// ───────────── STORY DATA (pure data, no React) ─────────────
// A new episode = rewrite this file. Paragraph indices refer to PARAS (= script paragraphs aligned to the narration).
import type { Emotion } from "./theme";

export type CharId =
  | "ami" | "amiOld" | "choto" | "ma" | "maOld" | "bou" | "pola" | "wife"
  | "police" | "uncle" | "aunt" | "doctor" | "neighbor" | "mourner";
export type Pose = "stand" | "sit" | "lie" | "floor";
export type BgKind = "morgue" | "village" | "courtyard" | "flat" | "office" | "hospital" | "road" | "grave" | "bedroom";
export type Tod = "day" | "eve" | "night" | "dawn";
export type Pt = { x: number; y: number };

export type Place = { x: number; y?: number; s?: number; pose?: Pose; flip?: boolean; prop?: "umbrella" | "phone" | "bag" | "torch" | "notebook" | "bike" };
export type SetDef = {
  bg: BgKind;
  cast: Partial<Record<CharId, Place>>;
  points: Record<string, Pt>;
  cam: { cx: number; cy: number; z: number };
};

export const CHAR_NAME: Record<CharId, string> = {
  ami: "আমি", amiOld: "আমি", choto: "ছোট ভাই", ma: "মা", maOld: "মা", bou: "ছোট ভাইয়ের বউ", pola: "পোলা",
  wife: "আমার বউ", police: "পুলিশ", uncle: "চাচা", aunt: "খালা", doctor: "ডাক্তার", neighbor: "প্রতিবেশী", mourner: "গ্রামবাসী",
};
export const CHAR_COLOR: Record<CharId, string> = {
  ami: "#2f7f7a", amiOld: "#2f7f7a", choto: "#7f9a55", ma: "#a14f63", maOld: "#a14f63", bou: "#d9503f", pola: "#e3a83b",
  wife: "#6b5ea8", police: "#5a6b4a", uncle: "#3b5b8c", aunt: "#b0713f", doctor: "#4a8fa8", neighbor: "#8a6a3c", mourner: "#6c6c6c",
};

// ───────── sets (location + default cast placement) ─────────
const P = (x: number, y = 935, s = 0.97, extra: Partial<Place> = {}): Place => ({ x, y, s, ...extra });

export const SETS: Record<string, SetDef> = {
  morgue: {
    bg: "morgue",
    cast: { ma: P(840, 905, 0.9), bou: P(560, 915, 0.92), ami: P(1120, 940, 1.0), police: P(1440, 945, 1.04) },
    points: { body: { x: 700, y: 720 }, door: { x: 1750, y: 480 } },
    cam: { cx: 960, cy: 560, z: 1.0 },
  },
  village: {
    bg: "village",
    cast: {
      ma: P(330, 905, 0.9, { pose: "sit" }), choto: P(1010, 945, 1.0), bou: P(1190, 940, 0.95), pola: P(880, 968, 0.66),
      ami: P(790, 945, 1.0), amiOld: P(1010, 945, 1.0), maOld: P(330, 905, 0.9, { pose: "sit" }),
    },
    points: { door: { x: 790, y: 470 }, window: { x: 1200, y: 300 }, tin: { x: 1560, y: 390 } },
    cam: { cx: 960, cy: 560, z: 1.0 },
  },
  courtyard: {
    bg: "courtyard",
    cast: {
      ma: P(640, 935, 0.9), choto: P(1280, 945), ami: P(930, 940, 1.0), bou: P(1420, 940, 0.95), pola: P(1130, 968, 0.66),
      aunt: P(430, 945, 0.94), uncle: P(1560, 945, 0.98), mourner: P(1700, 950, 0.97), neighbor: P(800, 950, 0.98),
    },
    points: { door: { x: 1560, y: 520 }, tree: { x: 300, y: 300 }, janaza: { x: 960, y: 760 } },
    cam: { cx: 960, cy: 560, z: 1.0 },
  },
  flat: {
    bg: "flat",
    cast: {
      ami: P(960, 905, 1.0, { pose: "sit" }), uncle: P(730, 905, 0.98, { pose: "sit" }), aunt: P(1190, 905, 0.94, { pose: "sit" }),
      wife: P(1450, 945, 0.95),
    },
    points: { window: { x: 260, y: 300 }, tv: { x: 1650, y: 450 }, phone: { x: 1000, y: 760 } },
    cam: { cx: 980, cy: 580, z: 1.0 },
  },
  office: {
    bg: "office",
    cast: { ami: P(1010, 905, 1.0, { pose: "sit" }) },
    points: { phone: { x: 1280, y: 770 }, window: { x: 380, y: 330 } },
    cam: { cx: 1050, cy: 570, z: 1.02 },
  },
  hospital: {
    bg: "hospital",
    cast: {
      ma: P(610, 772, 0.9, { pose: "lie" }), choto: P(1040, 930, 1.0, { pose: "sit" }), doctor: P(1380, 940, 1.0), ami: P(1640, 945, 1.0),
      bou: P(1150, 955, 0.95, { pose: "floor" }), pola: P(1500, 968, 0.66), neighbor: P(1260, 945, 0.98),
    },
    points: { door: { x: 1700, y: 480 }, bed: { x: 520, y: 640 } },
    cam: { cx: 960, cy: 570, z: 1.0 },
  },
  road: {
    bg: "road",
    cast: { choto: P(980, 905, 1.0), neighbor: P(700, 905, 0.98), ma: P(1010, 840, 0.9, { pose: "sit" }), mourner: P(1260, 905, 0.97) },
    points: { ahead: { x: 1700, y: 600 } },
    cam: { cx: 960, cy: 600, z: 1.0 },
  },
  grave: {
    bg: "grave",
    cast: {
      uncle: P(560, 930, 0.98), mourner: P(780, 940, 0.97), neighbor: P(1000, 945, 0.98), ami: P(1200, 950, 1.0),
      bou: P(1350, 960, 0.95), pola: P(1470, 975, 0.66), ma: P(1740, 800, 0.7),
    },
    points: { grave: { x: 780, y: 760 }, far: { x: 1740, y: 600 } },
    cam: { cx: 1000, cy: 580, z: 1.0 },
  },
  bedroom: {
    bg: "bedroom",
    cast: { ami: P(1080, 905, 1.0, { pose: "sit" }), amiOld: P(1080, 905, 1.0, { pose: "sit" }), wife: P(560, 790, 0.95, { pose: "lie" }) },
    points: { window: { x: 1500, y: 300 }, phone: { x: 1060, y: 760 } },
    cam: { cx: 960, cy: 580, z: 1.0 },
  },
};

// ───────── sequence of shots (a new entry = a cut) ─────────
export type EntryIn = {
  p: number;
  set: keyof typeof SETS;
  tod: Tod;
  who: CharId[];
  at?: Partial<Record<CharId, Partial<Place>>>;
  emo?: Partial<Record<CharId, Emotion>>;
  target?: Partial<Record<CharId, CharId | string>>;
  amb?: [string, number][];
  cam?: { cx: number; cy: number; z: number };
  fx?: string[];
  dip?: number;
};

export const ENTRIES: EntryIn[] = [
  { p: 0, set: "morgue", tod: "day", who: ["ma", "bou", "ami", "police"], emo: { ma: "sad", bou: "cry", ami: "sad", police: "tired" }, target: { ma: "body", bou: "body", ami: "ma", police: "ma" }, dip: 20 },
  { p: 12, set: "courtyard", tod: "day", who: ["ami", "choto", "ma"], at: { ami: { x: 900 }, choto: { x: 1250 }, ma: { x: 1620, y: 930 } }, emo: { ami: "neutral", choto: "happy", ma: "neutral" }, target: { ami: "choto", choto: "ami", ma: "ami" }, dip: 26 },
  { p: 14, set: "courtyard", tod: "day", who: ["ma", "aunt", "uncle", "choto"], at: { ma: { x: 760 }, aunt: { x: 520 }, uncle: { x: 1020, y: 950 }, choto: { x: 1650, y: 960, s: 0.95 } }, emo: { ma: "happy", aunt: "happy", uncle: "happy", choto: "tired" }, target: { ma: "aunt", aunt: "ma", uncle: "ma", choto: "floor" } },
  { p: 17, set: "village", tod: "day", who: ["ma", "choto"], at: { choto: { x: 760 } }, emo: { ma: "grumpy", choto: "happy" }, target: { ma: "choto", choto: "ma" } },
  { p: 23, set: "village", tod: "day", who: ["choto", "bou", "pola"], at: { choto: { x: 1000 }, bou: { x: 1220 }, pola: { x: 800 } }, emo: { choto: "happy", bou: "neutral", pola: "happy" }, target: { choto: "pola", bou: "choto", pola: "choto" } },
  { p: 24, set: "village", tod: "day", who: ["ma", "ami", "choto"], at: { ami: { x: 900 }, choto: { x: 1300 } }, emo: { ma: "happy", ami: "neutral", choto: "happy" }, target: { ma: "ami", ami: "ma", choto: "ami" } },
  { p: 25, set: "village", tod: "day", who: ["ma", "ami", "choto"], at: { ma: { x: 600, y: 935, pose: "stand" }, ami: { x: 940 }, choto: { x: 1330 } }, emo: { ma: "happy", ami: "neutral", choto: "happy" }, target: { ma: "ami", ami: "ma", choto: "ami" } },
  { p: 33, set: "courtyard", tod: "eve", who: ["ami", "choto"], at: { ami: { x: 880 }, choto: { x: 1230 } }, emo: { ami: "neutral", choto: "happy" }, target: { ami: "choto", choto: "ami" }, dip: 20 },
  { p: 38, set: "village", tod: "eve", who: ["choto"], at: { choto: { x: 1380 } }, emo: { choto: "happy" }, target: { choto: "tin" }, cam: { cx: 1300, cy: 560, z: 1.2 } },
  { p: 39, set: "office", tod: "day", who: ["ami"], emo: { ami: "tired" }, target: { ami: "window" }, dip: 22 },
  { p: 40, set: "village", tod: "eve", who: ["choto"], at: { choto: { x: 1000, prop: "phone" } }, emo: { choto: "happy" }, target: { choto: "door" } },
  { p: 42, set: "office", tod: "day", who: ["ami"], emo: { ami: "tired" }, target: { ami: "phone" } },
  { p: 44, set: "village", tod: "eve", who: ["choto"], at: { choto: { x: 1000, prop: "phone" } }, emo: { choto: "happy" }, target: { choto: "door" } },
  { p: 46, set: "office", tod: "day", who: ["ami"], emo: { ami: "happy" }, target: { ami: "phone" } },
  { p: 47, set: "village", tod: "eve", who: ["choto"], at: { choto: { x: 1000, prop: "phone" } }, emo: { choto: "worried" }, target: { choto: "door" } },
  { p: 49, set: "office", tod: "day", who: ["ami"], emo: { ami: "grumpy" }, target: { ami: "phone" } },
  { p: 52, set: "village", tod: "night", who: ["choto"], at: { choto: { x: 1000, prop: "phone" } }, emo: { choto: "sad" }, target: { choto: "floor" }, dip: 20 },
  { p: 53, set: "office", tod: "night", who: ["ami"], emo: { ami: "tired" }, target: { ami: "window" } },
  { p: 54, set: "flat", tod: "night", who: ["ami", "uncle", "aunt", "wife"], emo: { ami: "happy", uncle: "happy", aunt: "happy", wife: "neutral" }, target: { ami: "uncle", uncle: "ami", aunt: "ami", wife: "ami" }, dip: 24 },
  { p: 60, set: "village", tod: "night", who: ["choto", "ma"], at: { choto: { x: 900, prop: "phone" }, ma: { x: 340 } }, emo: { choto: "worried", ma: "tired" }, target: { choto: "door", ma: "choto" } },
  { p: 61, set: "flat", tod: "night", who: ["ami", "uncle", "aunt", "wife"], emo: { ami: "grumpy", uncle: "neutral", aunt: "neutral", wife: "neutral" }, target: { ami: "phone", uncle: "ami", aunt: "ami", wife: "ami" } },
  { p: 63, set: "village", tod: "night", who: ["choto", "ma"], at: { choto: { x: 900, prop: "phone" }, ma: { x: 340 } }, emo: { choto: "worried", ma: "tired" }, target: { choto: "door", ma: "choto" } },
  { p: 65, set: "flat", tod: "night", who: ["ami", "uncle", "aunt", "wife"], emo: { ami: "grumpy", uncle: "neutral", aunt: "neutral", wife: "worried" }, target: { ami: "phone", uncle: "ami", aunt: "ami", wife: "ami" } },
  { p: 67, set: "village", tod: "night", who: ["choto", "ma"], at: { choto: { x: 900, prop: "phone" }, ma: { x: 340 } }, emo: { choto: "sad", ma: "tired" }, target: { choto: "door", ma: "choto" } },
  { p: 74, set: "flat", tod: "night", who: ["ami", "uncle", "aunt", "wife"], emo: { ami: "grumpy", uncle: "neutral", aunt: "neutral", wife: "worried" }, target: { ami: "phone", uncle: "ami", aunt: "ami", wife: "ami" } },
  { p: 76, set: "village", tod: "night", who: ["choto", "ma"], at: { choto: { x: 900, prop: "phone" }, ma: { x: 340 } }, emo: { choto: "sad", ma: "tired" }, target: { choto: "floor", ma: "choto" } },
  { p: 79, set: "road", tod: "night", who: ["neighbor", "ma", "choto"], at: { neighbor: { x: 640 }, ma: { x: 1010, y: 860 }, choto: { x: 1360, prop: "umbrella" } }, emo: { neighbor: "tired", ma: "tired", choto: "worried" }, target: { neighbor: "ahead", ma: "choto", choto: "ma" }, dip: 20 },
  { p: 80, set: "hospital", tod: "night", who: ["ma", "choto", "doctor"], emo: { ma: "tired", choto: "worried", doctor: "neutral" }, target: { choto: "ma", doctor: "choto" }, dip: 18 },
  { p: 84, set: "village", tod: "night", who: ["bou", "pola"], at: { bou: { x: 1000, prop: "phone" }, pola: { x: 1690, y: 790, s: 0.66, pose: "lie" } }, emo: { bou: "worried", pola: "sleep" }, target: { bou: "door", pola: "bou" }, dip: 18 },
  { p: 86, set: "hospital", tod: "night", who: ["ma", "choto"], at: { choto: { prop: "phone" } }, emo: { ma: "tired", choto: "worried" }, target: { choto: "ma" } },
  { p: 90, set: "flat", tod: "night", who: ["ami", "uncle", "aunt", "wife"], emo: { ami: "neutral", uncle: "happy", aunt: "happy", wife: "neutral" }, target: { ami: "phone", uncle: "aunt", aunt: "uncle", wife: "ami" }, dip: 20 },
  { p: 102, set: "village", tod: "night", who: ["bou", "choto", "pola"], at: { bou: { x: 1300 }, choto: { x: 980 }, pola: { x: 1690, y: 790, s: 0.66, pose: "lie" } }, emo: { bou: "worried", choto: "worried", pola: "sleep" }, target: { bou: "choto", choto: "bou", pola: "choto" }, dip: 20 },
  { p: 110, set: "village", tod: "night", who: ["choto", "pola"], at: { choto: { x: 1420, prop: "bag" }, pola: { x: 1690, y: 790, s: 0.66, pose: "lie" } }, emo: { choto: "sad", pola: "sleep" }, target: { choto: "pola", pola: "choto" }, cam: { cx: 1450, cy: 600, z: 1.3 } },
  { p: 113, set: "road", tod: "night", who: ["choto"], at: { choto: { prop: "bike" } }, emo: { choto: "worried" }, target: { choto: "ahead" }, dip: 16 },
  { p: 116, set: "road", tod: "night", who: ["mourner"], at: { mourner: { x: 1000, prop: "torch" } }, emo: { mourner: "worried" }, target: { mourner: "floor" } },
  { p: 118, set: "hospital", tod: "night", who: ["ma", "doctor", "neighbor"], at: { doctor: { x: 1130 }, neighbor: { x: 1300 } }, emo: { ma: "sleep", doctor: "sad", neighbor: "sad" }, target: { doctor: "floor", neighbor: "floor" }, dip: 20 },
  { p: 119, set: "bedroom", tod: "dawn", who: ["ami", "wife"], emo: { ami: "tired", wife: "sleep" }, target: { ami: "phone" }, dip: 30 },
  { p: 124, set: "hospital", tod: "day", who: ["ma", "bou", "pola", "ami"], at: { ami: { x: 1260 }, pola: { x: 1420 }, bou: { x: 1040 } }, emo: { ma: "tired", bou: "cry", pola: "sad", ami: "worried" }, target: { ami: "ma", bou: "floor", pola: "ami", ma: "bou" }, dip: 26 },
  { p: 129, set: "morgue", tod: "day", who: ["ma", "bou", "ami", "police"], emo: { ma: "sad", bou: "cry", ami: "sad", police: "tired" }, target: { ma: "body", bou: "body", ami: "ma", police: "ma" }, dip: 24 },
  { p: 154, set: "courtyard", tod: "day", who: ["ami", "bou", "pola", "uncle", "mourner", "neighbor"], at: { ami: { x: 1020 }, bou: { x: 1230 }, pola: { x: 1380 }, uncle: { x: 460 }, mourner: { x: 1700 }, neighbor: { x: 380, y: 960 } }, emo: { ami: "sad", bou: "cry", pola: "sad", uncle: "sad", mourner: "sad", neighbor: "sad" }, target: { ami: "janaza", bou: "janaza", pola: "janaza", uncle: "janaza", mourner: "janaza", neighbor: "janaza" }, fx: ["janaza"], dip: 24 },
  { p: 158, set: "grave", tod: "day", who: ["uncle", "mourner", "neighbor", "ami", "bou", "pola", "ma"], emo: { uncle: "sad", mourner: "sad", neighbor: "sad", ami: "sad", bou: "cry", pola: "sad", ma: "grumpy" }, target: { uncle: "grave", mourner: "grave", neighbor: "grave", ami: "grave", bou: "grave", pola: "grave", ma: "far" }, dip: 24 },
  { p: 163, set: "village", tod: "day", who: ["ma", "ami"], at: { ami: { x: 940 } }, emo: { ma: "sad", ami: "sad" }, target: { ma: "floor", ami: "ma" }, dip: 20 },
  { p: 164, set: "courtyard", tod: "night", who: ["ma"], at: { ma: { x: 900 } }, emo: { ma: "sad" }, target: { ma: "tree" }, dip: 20 },
  { p: 165, set: "village", tod: "day", who: ["ma", "ami"], at: { ma: { x: 660, y: 935, pose: "stand" }, ami: { x: 1050 } }, emo: { ma: "sad", ami: "sad" }, target: { ma: "door", ami: "ma" }, dip: 18 },
  { p: 171, set: "village", tod: "day", who: ["ma", "ami"], at: { ma: { x: 640, y: 935, pose: "stand" }, ami: { x: 1100 } }, emo: { ma: "sad", ami: "worried" }, target: { ma: "floor", ami: "ma" } },
  { p: 177, set: "village", tod: "day", who: ["pola", "ma", "ami"], at: { pola: { x: 640, y: 970, s: 0.68 }, ma: { x: 330 }, ami: { x: 1250 } }, emo: { pola: "neutral", ma: "sad", ami: "sad" }, target: { pola: "ma", ma: "pola", ami: "pola" }, dip: 22 },
  { p: 206, set: "flat", tod: "night", who: ["ami"], emo: { ami: "sad" }, target: { ami: "phone" }, dip: 26 },
  { p: 210, set: "village", tod: "day", who: ["maOld", "amiOld", "pola"], at: { amiOld: { x: 960 }, pola: { x: 1300, y: 960, s: 0.9 } }, emo: { maOld: "tired", amiOld: "neutral", pola: "neutral" }, target: { maOld: "amiOld", amiOld: "maOld", pola: "maOld" }, dip: 40 },
  { p: 212, set: "village", tod: "night", who: ["maOld", "amiOld"], at: { amiOld: { x: 1050 }, maOld: { x: 330 } }, emo: { maOld: "tired", amiOld: "tired" }, target: { maOld: "amiOld", amiOld: "phone" }, dip: 24 },
  { p: 217, set: "bedroom", tod: "night", who: ["amiOld"], emo: { amiOld: "sad" }, target: { amiOld: "phone" }, dip: 30 },
];

// ───────── speakers of dialogue paragraphs: [who, to] ─────────
export const SPK: Record<number, [CharId, CharId | null]> = {
  5: ["ma", "police"], 7: ["police", "ma"], 9: ["ma", "police"],
  14: ["ma", "aunt"], 16: ["ma", "uncle"], 20: ["ma", "choto"], 22: ["choto", "ma"],
  27: ["ami", "ma"], 29: ["ma", "ami"], 31: ["choto", "ami"],
  35: ["ami", "choto"], 37: ["choto", "ami"],
  41: ["choto", null], 43: ["ami", null], 45: ["choto", null], 48: ["choto", null], 51: ["ami", null],
  60: ["choto", null], 62: ["ami", null], 64: ["choto", null], 66: ["ami", null], 69: ["choto", null],
  71: ["ma", "choto"], 73: ["choto", "ma"], 75: ["ami", null], 77: ["choto", null],
  83: ["choto", null], 85: ["bou", null], 87: ["choto", null],
  95: ["wife", "ami"], 97: ["ami", "wife"], 98: ["wife", "ami"], 100: ["ami", "wife"],
  104: ["bou", "choto"], 107: ["choto", "bou"], 111: ["choto", "pola"],
  121: ["bou", null], 126: ["pola", "ami"],
  132: ["police", "bou"], 136: ["ma", "police"], 138: ["police", "ma"], 141: ["ma", "police"], 143: ["bou", "ma"], 147: ["ma", "bou"],
  156: ["pola", "uncle"],
  167: ["ami", "ma"], 169: ["ma", "ami"], 173: ["ami", "ma"], 175: ["ma", "ami"],
  179: ["pola", "ma"], 182: ["pola", "ma"], 185: ["pola", "ma"], 188: ["pola", "ma"], 191: ["pola", "ma"],
  195: ["ma", "pola"], 198: ["ma", "pola"], 201: ["ma", "ami"], 204: ["ma", "ami"],
  213: ["maOld", "amiOld"], 215: ["amiOld", "maOld"], 222: ["amiOld", null],
};
/** paragraphs that are phone messages (shown on a phone screen instead of a bubble) */
export const MSG_PARAS = [89];

// ───────── emotions over time [paragraph, who, emotion] ─────────
export const EMO: [number, CharId, Emotion][] = [
  [1, "bou", "cry"], [5, "ma", "grumpy"], [7, "police", "grumpy"], [9, "ma", "sad"], [10, "police", "worried"], [11, "ami", "worried"],
  [13, "ami", "tired"], [16, "choto", "sad"], [17, "choto", "happy"], [18, "ma", "grumpy"], [20, "ma", "grumpy"], [22, "choto", "happy"],
  [29, "ma", "grumpy"], [31, "choto", "happy"], [32, "ami", "worried"], [35, "ami", "grumpy"], [36, "choto", "happy"], [37, "choto", "happy"],
  [43, "ami", "happy"], [51, "ami", "grumpy"], [56, "ami", "grumpy"], [58, "ami", "grumpy"], [60, "choto", "worried"],
  [64, "choto", "worried"], [69, "choto", "sad"], [71, "ma", "grumpy"], [75, "ami", "grumpy"],
  [88, "choto", "worried"], [92, "ami", "happy"], [95, "wife", "worried"], [100, "ami", "neutral"], [101, "ami", "tired"],
  [104, "bou", "sad"], [107, "choto", "sad"], [111, "choto", "sad"], [112, "choto", "worried"],
  [121, "bou", "cry"], [122, "ami", "shock"], [123, "ami", "cry"], [126, "pola", "worried"], [127, "ami", "cry"],
  [136, "ma", "grumpy"], [138, "police", "worried"], [142, "bou", "cry"], [144, "ma", "cry"], [147, "ma", "grumpy"], [148, "ami", "worried"],
  [153, "ami", "cry"], [156, "pola", "worried"], [158, "ma", "sad"], [160, "ami", "tired"], [167, "ami", "worried"], [169, "ma", "sad"],
  [175, "ma", "sad"], [179, "pola", "neutral"], [183, "pola", "sad"], [188, "pola", "worried"], [193, "ma", "cry"], [195, "ma", "cry"],
  [198, "ma", "sad"], [202, "ami", "cry"], [204, "ma", "cry"], [213, "maOld", "worried"], [215, "amiOld", "sad"], [216, "maOld", "sad"],
  [220, "amiOld", "cry"], [222, "amiOld", "cry"],
];

// ───────── body acts [fromP, toP, who, act]  (toP inclusive) ─────────
export type Act = "phoneEar" | "phoneHold" | "face" | "point" | "notebook" | "bow" | "hug" | "pocket";
export const ACTS: [number, number, CharId, Act][] = [
  [40, 41, "choto", "phoneEar"], [44, 45, "choto", "phoneEar"], [47, 48, "choto", "phoneEar"], [52, 52, "choto", "phoneHold"],
  [60, 70, "choto", "phoneEar"], [72, 73, "choto", "phoneEar"], [76, 78, "choto", "phoneEar"],
  [84, 87, "bou", "phoneEar"], [86, 87, "choto", "phoneEar"], [88, 89, "choto", "phoneHold"], [90, 91, "ami", "phoneHold"],
  [58, 62, "ami", "phoneEar"], [65, 66, "ami", "phoneEar"], [74, 75, "ami", "phoneEar"], [42, 43, "ami", "phoneEar"], [46, 46, "ami", "phoneEar"], [49, 51, "ami", "phoneEar"],
  [120, 121, "ami", "phoneEar"], [1, 4, "bou", "face"], [123, 128, "bou", "face"], [129, 131, "bou", "face"], [142, 142, "bou", "point"], [144, 147, "ma", "face"],
  [154, 157, "bou", "face"], [158, 162, "bou", "face"], [193, 199, "ma", "hug"], [202, 202, "ami", "bow"], [205, 209, "ami", "bow"],
  [181, 192, "pola", "notebook"], [127, 127, "ami", "hug"], [220, 222, "amiOld", "phoneHold"], [217, 219, "amiOld", "phoneHold"], [206, 209, "ami", "phoneHold"],
  [112, 112, "choto", "pocket"], [110, 111, "choto", "hug"],
];

// ───────── gaze overrides [fromP, toP, who, target] ─────────
export const GAZE: [number, number, CharId, string][] = [
  [1, 1, "ami", "body"], [1, 4, "ma", "body"], [8, 9, "ma", "body"], [11, 11, "ami", "floor"],
  [56, 58, "ami", "phone"], [70, 70, "choto", "ma"], [71, 71, "choto", "ma"], [90, 93, "ami", "phone"], [101, 101, "ami", "floor"],
  [148, 153, "ami", "ma"], [145, 147, "ma", "floor"], [160, 162, "ma", "far"], [202, 209, "ami", "floor"], [216, 216, "maOld", "floor"],
  [212, 212, "amiOld", "phone"], [105, 105, "choto", "floor"], [127, 128, "ami", "floor"],
];

// ───────── movement: [fromP, toP, who, x0, x1, (y0, y1)] — walk between positions ─────────
export const MOVES: [number, number, CharId, number, number, number?, number?][] = [
  [24, 24, "ami", 790, 900, 745, 945], [125, 126, "pola", 1640, 1420, 968, 968], [124, 124, "ami", 1710, 1260, 770, 945],
  [113, 113, "choto", -300, 1320, 905, 905], [79, 79, "neighbor", 640, 640], [118, 118, "neighbor", 2000, 1300],
  [164, 164, "ma", 1500, 900],
];

// ───────── camera focus for narration paragraphs: [paragraph, who | point-name | x,y,z] ─────────
export const FOC: [number, string][] = [
  [0, "ma"], [1, "body"], [3, "bou"], [4, "ma"], [6, "police"], [8, "ma"], [10, "police"], [11, "ami"],
  [12, "ami"], [13, "ami"], [15, "choto"], [17, "choto"], [18, "ma"], [19, "ma"], [21, "choto"], [23, "bou"], [24, "ami"], [25, "ma"], [30, "choto"], [32, "ami"],
  [33, "choto"], [36, "choto"], [38, "tin"], [39, "ami"], [40, "choto"], [46, "ami"], [52, "choto"], [53, "ami"],
  [54, "ami"], [55, "ami"], [56, "ami"], [58, "ami"], [59, "ami"], [65, "ami"], [67, "choto"], [70, "ma"],
  [79, "ma"], [81, "choto"], [82, "choto"], [84, "bou"], [88, "choto"], [90, "ami"], [93, "ami"], [101, "ami"],
  [102, "bou"], [105, "choto"], [108, "bou"], [109, "bou"], [110, "choto"], [112, "choto"],
  [122, "ami"], [123, "ami"], [124, "bou"], [125, "pola"], [127, "ami"], [128, "pola"],
  [129, "police"], [130, "police"], [133, "ma"], [134, "ma"], [135, "ma"], [139, "ma"], [142, "bou"], [144, "ma"], [145, "ma"], [146, "ma"], [148, "ami"], [149, "ami"], [152, "bou"], [153, "ami"],
  [155, "pola"], [157, "pola"], [158, "ma"], [159, "ma"], [160, "ami"], [161, "ma"], [162, "ma"],
  [163, "ma"], [164, "ma"], [165, "ma"], [170, "ami"], [171, "ma"], [174, "ma"], [176, "ami"],
  [177, "pola"], [180, "ma"], [181, "pola"], [183, "pola"], [184, "ma"], [186, "ma"], [189, "ma"], [192, "ma"], [193, "ma"], [196, "pola"], [197, "ma"],
  [199, "ma"], [202, "ami"], [203, "ma"], [205, "ami"],
  [206, "ami"], [207, "ami"], [208, "ami"], [210, "maOld"], [211, "maOld"], [212, "amiOld"], [214, "amiOld"], [216, "maOld"],
  [217, "amiOld"], [218, "amiOld"], [219, "amiOld"], [220, "amiOld"], [221, "amiOld"],
];

// ───────── close-up cutaways (full-frame inserts) ─────────
export type InsKind = "scar" | "tinbox" | "phone:missed" | "phone:type" | "phone:recv" | "phone:log" | "phone:saved" | "phone:calling" | "sandals" | "plate" | "notebook" | "sign";
export type Ins = { p0: number; p1: number; a?: number; b?: number; kind: InsKind };
export const INS: Ins[] = [
  { p0: 1, p1: 1, a: 0.45, b: 1, kind: "scar" },
  { p0: 38, p1: 38, a: 0.5, b: 1, kind: "tinbox" },
  { p0: 56, p1: 58, a: 0.0, b: 0.6, kind: "phone:missed" },
  { p0: 88, p1: 89, a: 0.2, b: 1, kind: "phone:type" },
  { p0: 90, p1: 90, a: 0.0, b: 1, kind: "phone:recv" },
  { p0: 102, p1: 102, a: 0.35, b: 1, kind: "tinbox" },
  { p0: 142, p1: 142, a: 0.15, b: 1, kind: "scar" },
  { p0: 144, p1: 144, a: 0.0, b: 1, kind: "scar" },
  { p0: 153, p1: 153, a: 0.1, b: 1, kind: "sign" },
  { p0: 165, p1: 165, a: 0.0, b: 1, kind: "sandals" },
  { p0: 171, p1: 171, a: 0.3, b: 1, kind: "plate" },
  { p0: 174, p1: 174, a: 0.0, b: 1, kind: "plate" },
  { p0: 182, p1: 182, a: 0.0, b: 1, kind: "notebook" },
  { p0: 208, p1: 209, a: 0.0, b: 1, kind: "phone:log" },
  { p0: 217, p1: 218, a: 0.0, b: 1, kind: "phone:saved" },
  { p0: 220, p1: 221, a: 0.0, b: 1, kind: "phone:calling" },
];

// ───────── special timed moments ─────────
export const IMPACT = { p: 114, frac: 0.8 }; // truck hits the cycle (visuals + crash sfx share this)

// ───────── ambience beds [name, volume] by default per (bg, tod) ─────────
export const AMB_DEFAULT: Record<string, [string, number][]> = {
  "morgue:day": [["hospital_hum", 0.5]],
  "village:day": [["birds_day", 0.35]],
  "village:eve": [["crickets_loop", 0.18], ["birds_day", 0.12]],
  "village:night": [["crickets_loop", 0.22], ["rain_loop", 0.35]],
  "courtyard:day": [["birds_day", 0.32]],
  "courtyard:eve": [["crickets_loop", 0.2], ["birds_day", 0.15]],
  "courtyard:night": [["crickets_loop", 0.3], ["wind_loop", 0.2]],
  "flat:night": [["fan_loop", 0.28], ["murmur_loop", 0.22], ["rain_loop", 0.18]],
  "office:day": [["murmur_loop", 0.1], ["fan_loop", 0.15]],
  "office:night": [["fan_loop", 0.15], ["tick", 0.2]],
  "hospital:night": [["hospital_hum", 0.3], ["beep_loop", 0.22], ["rain_loop", 0.2], ["oxygen_loop", 0.25]],
  "hospital:day": [["hospital_hum", 0.3], ["beep_loop", 0.2], ["oxygen_loop", 0.2], ["murmur_loop", 0.1]],
  "road:night": [["rain_heavy", 0.55], ["wind_loop", 0.2]],
  "grave:day": [["wind_loop", 0.3], ["birds_day", 0.18]],
  "bedroom:dawn": [["birds_day", 0.2], ["fan_loop", 0.15]],
  "bedroom:night": [["rain_loop", 0.3], ["tick", 0.18]],
};

// ───────── one-shot SFX cues [paragraph, fraction-of-paragraph, name, volume] (kept LOW; mixed under the narration) ─────────
export const SFX: [number, number, string, number][] = [
  [0, 0.0, "sting", 0.35], [1, 0.0, "heartbeat", 0.45], [9, 0.5, "sigh", 0.3],
  [12, 0.0, "rooster", 0.5], [12, 0.5, "hen_coop", 0.4], [14, 0.4, "hen_food", 0.35], [17, 0.15, "hen_egg", 0.3], [17, 0.7, "pour", 0.35],
  [21, 0.0, "hen_coop", 0.2], [25, 0.5, "cloth", 0.3], [33, 0.3, "hen_coop", 0.3], [38, 0.55, "tin_open", 0.4], [38, 0.85, "paper", 0.3],
  [40, 0.0, "phone_buzz", 0.35], [42, 0.0, "phone_buzz", 0.4], [44, 0.0, "phone_buzz", 0.35], [46, 0.1, "phone_buzz", 0.4], [47, 0.0, "phone_buzz", 0.35], [49, 0.0, "phone_buzz", 0.4],
  [52, 0.5, "sigh", 0.3], [54, 0.0, "clink", 0.4], [55, 0.5, "phone_ring", 0.5], [56, 0.0, "phone_ring", 0.5], [57, 0.0, "phone_ring", 0.5], [58, 0.0, "phone_ring", 0.5],
  [65, 0.0, "tick", 0.25], [71, 0.0, "cloth", 0.25], [78, 0.3, "thud", 0.25],
  [79, 0.0, "van_rattle", 0.5], [79, 0.0, "steps_wet", 0.4], [79, 0.3, "thunder", 0.5], [81, 0.2, "paper", 0.2],
  [90, 0.0, "phone_buzz", 0.45], [94, 0.0, "clink", 0.3],
  [102, 0.3, "tin_open", 0.45], [102, 0.6, "paper", 0.4], [109, 0.3, "paper", 0.35], [112, 0.1, "door_creak", 0.4], [112, 0.6, "door_clasp", 0.4],
  [113, 0.0, "chain_ride", 0.45], [113, 0.6, "bike_bell", 0.35], [114, -0.15, "truck_pass", 0.6], [114, 0.3, "horn", 0.55], [114, 0.8, "crash", 0.7],
  [115, 0.0, "thunder", 0.45], [115, 0.3, "splash", 0.3], [116, 0.5, "steps_wet", 0.4], [117, 0.0, "van_rattle", 0.4], [118, 0.0, "sting", 0.35], [118, 0.3, "sigh", 0.3],
  [119, 0.0, "phone_ring", 0.5], [119, 0.0, "rooster", 0.3], [123, 0.8, "thud", 0.45], [123, 0.0, "heartbeat", 0.4],
  [124, 0.0, "steps", 0.4], [125, 0.0, "steps", 0.4], [127, 0.0, "woman_cry", 0.2],
  [130, 0.0, "cloth", 0.3], [142, 0.4, "cloth", 0.4], [145, 0.0, "heartbeat", 0.4], [153, 0.5, "paper", 0.35],
  [154, 0.0, "woman_cry", 0.25], [156, 0.0, "sigh", 0.25], [158, 0.0, "digging", 0.4], [159, 0.0, "woman_cry", 0.2],
  [164, 0.5, "dog_bark", 0.2], [165, 0.3, "sandal_shuffle", 0.3], [168, 0.0, "steps_soft", 0.3], [171, 0.4, "plate", 0.35], [174, 0.5, "plate", 0.3],
  [177, 0.0, "steps", 0.3], [181, 0.0, "page", 0.4], [182, 0.5, "page", 0.3], [193, 0.0, "cloth", 0.3], [193, 0.4, "woman_cry", 0.3],
  [201, 0.0, "sting", 0.3], [206, 0.0, "heartbeat", 0.35],
  [212, 0.1, "phone_ring", 0.45], [212, 0.2, "dog_bark", 0.18], [216, 0.0, "sigh", 0.3], [217, 0.0, "tick", 0.25],
  [220, 0.0, "phone_ring", 0.5], [221, 0.0, "phone_ring", 0.5], [222, 0.0, "heartbeat", 0.4], [222, 0.9, "sting", 0.35],
];
