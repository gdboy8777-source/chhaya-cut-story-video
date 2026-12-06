// Chhaya-Cut ফেসবুক পোস্ট রেন্ডার — 1080×1350 PNG
// ব্যবহার: node render.mjs [startId] [endId]
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { IDEAS, CHAR_NAMES, CHAR_COLORS } from "./src/content.js";
import { composePost } from "./src/scene.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, "posts");

const start = parseInt(process.argv[2] || "1", 10);
const end = parseInt(process.argv[3] || "100", 10);

const slug = (s) =>
  s.replace(/[^\w\u0980-\u09FF-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "post";

const ids = IDEAS.filter((i) => i.id >= start && i.id <= end).map((i) => i.id);
if (ids.length === 0) {
  console.log(`No ideas in range ${start}-${end}`);
  process.exit(1);
}

await mkdir(OUT, { recursive: true });

const t0 = Date.now();
let ok = 0;
for (let k = 0; k < ids.length; k++) {
  const idea = IDEAS.find((i) => i.id === ids[k]);
  const svg = composePost(idea, CHAR_NAMES, CHAR_COLORS);
  const file = join(OUT, `${String(idea.id).padStart(3, "0")}-${slug(idea.headline)}.png`);
  try {
    await sharp(Buffer.from(svg), { density: 96 })
      .resize(1080, 1350)
      .png({ compressionLevel: 8 })
      .toFile(file);
    ok++;
    process.stdout.write(`\r[${k + 1}/${ids.length}] ${idea.id} ✓`);
  } catch (e) {
    console.error(`\nFAIL ${idea.id}: ${e.message}`);
  }
}
const secs = ((Date.now() - t0) / 1000).toFixed(1);
console.log(`\nDone: ${ok}/${ids.length} rendered in ${secs}s → ${OUT}`);
