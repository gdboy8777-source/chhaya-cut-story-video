// generates STORYBOARD.md from the story data:  npx tsx tools/make_storyboard.ts
import { writeFileSync } from "node:fs";
import { ENTRY_LIST, INS_WINS, LINES, DURATION } from "../src/remotion/director";
import { CHAR_NAME, SETS, SFX } from "../src/remotion/story";

const mmss = (f: number) => `${Math.floor(f / 1800)}:${String(Math.round(f / 30) % 60).padStart(2, "0")}`;
const BG: Record<string, string> = { morgue: "লাশ শনাক্তকরণ কক্ষ", village: "গ্রামের মাটির ঘর", courtyard: "উঠান", flat: "শহরের ফ্ল্যাট", office: "অফিস", hospital: "উপজেলা স্বাস্থ্য কমপ্লেক্স", road: "রাতের রাস্তা", grave: "কবরস্থান", bedroom: "শোবার ঘর" };
let md = `# STORYBOARD — “ভয় পাইস না ভাই, আমি আসতাছি।”\n\n1920×1080 · 30fps · ${mmss(DURATION)} · ${ENTRY_LIST.length} shots · narration-synced (silence-DP alignment of ${LINES.length} paragraphs)\n\n## Rules followed (from the Chhaya-Cut style zip)\n- one ink colour #2B1D33, flat fills, line-boil filter (seed/3 frames), toon shadow on left of head/body\n- dialogue = speech bubbles (tail → speaker's head, live camera projection), NO subtitles\n- eye-contact / thinking glance / blinks / emotions / breathing / gestures; lips follow REAL audio loudness\n- camera: wide → push-in on speaker (headroom for bubble) → reaction; handheld noise; parallax foreground\n- warm vignette + light film grain; SFX at -16 dB, ambience at -24 dB under the narration\n\n| # | time | location | cast | dialogue | inserts | sfx | first line |\n|---|---|---|---|---|---|---|---|\n`;
for (const e of ENTRY_LIST) {
  const d = LINES.filter((l) => l.i >= e.p && l.i < e.pEnd && l.dialog).length;
  const ins = INS_WINS.filter((w) => w.p0 >= e.p && w.p0 < e.pEnd).map((w) => w.kind).join(", ");
  const sfx = [...new Set(SFX.filter(([p]) => p >= e.p && p < e.pEnd).map((s) => s[2]))].join(", ");
  md += `| ${e.k + 1} | ${mmss(e.from)}–${mmss(e.to)} | ${BG[SETS[e.set].bg]} (${e.tod}) | ${e.who.map((w) => CHAR_NAME[w]).join(", ")} | ${d} | ${ins || "—"} | ${sfx || "—"} | ${LINES[e.p].text.slice(0, 40)} |\n`;
}
writeFileSync("STORYBOARD.md", md);
console.log("ok");
