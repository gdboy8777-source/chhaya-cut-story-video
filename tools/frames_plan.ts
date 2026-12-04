// prints the render chunks as a JSON matrix:  npx tsx tools/frames_plan.ts 20
import { DURATION } from "../src/remotion/director";

const n = Number(process.argv[2] ?? 20);
const size = Math.ceil(DURATION / n);
const chunks = Array.from({ length: n }, (_, i) => ({ id: String(i).padStart(2, "0"), a: i * size, b: Math.min(DURATION - 1, (i + 1) * size - 1) })).filter((c) => c.a < DURATION);
console.log(JSON.stringify({ include: chunks }));
