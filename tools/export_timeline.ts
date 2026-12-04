// writes build/timeline.json (sfx cues + ambience beds, in seconds) from the story data
import { mkdirSync, writeFileSync } from "node:fs";
import { sfxTimeline, DURATION } from "../src/remotion/director";

mkdirSync("build", { recursive: true });
writeFileSync("build/timeline.json", JSON.stringify(sfxTimeline(), null, 1));
console.log("timeline ok, frames:", DURATION);
