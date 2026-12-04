// Renders QA stills for every shot (and every insert / dialogue) – half-res JPEGs.  usage: npx tsx tools/render_stills.ts [frame,frame,…]
import path from "node:path";
import { mkdirSync } from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { ENTRY_LIST, INS_WINS, LINES, IMPACT_FRAME } from "../src/remotion/director";

const arg = process.argv[2];
let frames: number[] = [];
if (arg) frames = arg.split(",").map(Number);
else {
  for (const e of ENTRY_LIST) {
    frames.push(e.from + 36);
    const d = LINES.find((l) => l.dialog && !l.msg && l.spk && e.place[l.spk] && l.start >= e.from && l.start < e.to);
    if (d) frames.push(Math.round((d.start + d.end) / 2));
  }
  for (const w of INS_WINS) frames.push(Math.round((w.from + w.to) / 2));
  frames.push(IMPACT_FRAME - 20, IMPACT_FRAME + 4, IMPACT_FRAME + 40);
}
frames = [...new Set(frames)].sort((a, b) => a - b);
mkdirSync("build/stills", { recursive: true });

const serveUrl = await bundle({ entryPoint: path.resolve("src/remotion/index.ts") });
const composition = await selectComposition({ serveUrl, id: "Episode" });
for (const f of frames) {
  const t0 = Date.now();
  await renderStill({ composition, serveUrl, frame: f, output: `build/stills/f_${String(f).padStart(5, "0")}.jpg`, imageFormat: "jpeg", jpegQuality: 78, scale: 0.5 });
  console.log("still", f, Date.now() - t0, "ms");
}
