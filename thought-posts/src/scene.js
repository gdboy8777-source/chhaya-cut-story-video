// Chhaya-Cut স্টাইলের SVG দৃশ্য জেনারেটর (স্ট্যাটিক পোস্টার এবং অ্যানিমেশনের একই প্যালেট/ইন্ক)
// প্যালেট এবং চরিত্রের LOOKS সরাসরি theme.ts / Character.tsx থেকে নেওয়া

export const INK = "#2b1d33";
export const C = {
  wall: "#ecdfcc",
  wallShade: "#dccbb2",
  night: "#27345a",
  nightDeep: "#18203d",
  lamp: "#ffc97a",
  paper: "#fffaf0",
  shadow: "rgba(110,52,72,0.16)",
};

// ──────────────────── চরিত্রের LOOKS (Character.tsx থেকে) ────────────────────
const LOOKS = {
  dadi: {
    skin: "#dcb792", cloth: "#a14f63", hairBack: "#a39ca6",
    top: "#a14f63", topLight: "#d79aa9", bottom: "saree", bottomColor: "#8d4457",
    hem: "#ecd0a3", brow: "#8b8591", glasses: true, wrinkles: true, cane: true,
  },
  amina: {
    skin: "#f0cca6", cloth: "#e3a83b", hairBack: "#7a5a3f",
    top: "#2f7f7a", topLight: "#6bb3a8", bottom: "dress", bottomColor: "#2f7f7a",
    hem: "#f4dca0", brow: INK, lashes: true, flower: true,
  },
  karim: {
    skin: "#d8a678", cloth: "#2b1d33", hairBack: "#2b1d33",
    top: "#7f9a55", topLight: "#a9bf7c", bottom: "lungi", bottomColor: "#3b5b8c",
    hem: "#e8d9b8", brow: INK, moustache: true,
  },
};

// ──────────────────── emotion টেকনিক (theme.ts থেকে) ────────────────────
const EMOTIONS = {
  neutral:   { browY: 0,  browAngle: 0,  lid: 0.05, mouth: "flat",   blush: 0.25 },
  happy:     { browY: -5, browAngle: 7,  lid: 0.18, mouth: "smile",  blush: 0.5 },
  worried:   { browY: -7, browAngle: 15, lid: 0.12, mouth: "frown",  blush: 0.2 },
  grumpy:    { browY: 3,  browAngle: -13, lid: 0.32, mouth: "frown",  blush: 0.15 },
  surprised: { browY: -16, browAngle: 2,  lid: -0.15, mouth: "o",      blush: 0.3 },
  tired:     { browY: 0,  browAngle: 9,  lid: 0.45, mouth: "flat",   blush: 0.2 },
};

// ──────────────────── helpers ────────────────────
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// বাংলা টেক্সট ওয়াইপ (অনুমানিক বর্গ: বাংলা ~0.56em, ল্যাটিন ~0.5em)
export function wrapText(text, maxWidth, fontSize) {
  const charW = (ch) => /[খগহজঢচছময়শসহ]/.test(ch) ? 0.62 : 0.54;
  const lines = [];
  let cur = "";
  for (const ch of text) {
    if (ch === " ") {
      if (cur + ch) {
        const w = [...cur + ch].reduce((a, c) => a + charW(c), 0) * fontSize;
        if (w > maxWidth) { lines.push(cur); cur = ""; }
        else cur += ch;
      }
      continue;
    }
    const w = [...cur + ch].reduce((a, c) => a + charW(c), 0) * fontSize;
    if (w > maxWidth && cur) { lines.push(cur); cur = ch; }
    else cur += ch;
  }
  if (cur) lines.push(cur);
  return lines;
}

// ──────────────────── রুম/পটভূমি ────────────────────
function roomBackground(scene) {
  const rain = scene === "rain";
  const dusk = scene === "dusk";
  const skyTop = dusk ? "#3a2f5a" : C.nightDeep;
  const skyBot = dusk ? "#7a4a5a" : C.night;
  const rainLines = Array.from({ length: 22 }, (_, i) => {
    const rx = 700 + ((i * 53) % 280);
    const ry = ((i * 97) % 300) - 20;
    return `<line x1="${rx}" y1="${ry}" x2="${rx - 6}" y2="${ry + 20}" stroke="#cfe0ff" stroke-width="2.5" stroke-linecap="round" opacity="0.8"/>`;
  }).join("");
  const stars = Array.from({ length: 14 }, (_, i) => {
    const cx = 720 + ((i * 71) % 240);
    const cy = 140 + ((i * 53) % 200);
    return `<circle cx="${cx}" cy="${cy}" r="${1.5 + (i % 3) * 0.8}" fill="#fff6dd" opacity="0.85"/>`;
  }).join("");
  return `
  <defs>
    <linearGradient id="skyg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${skyTop}"/>
      <stop offset="1" stop-color="${skyBot}"/>
    </linearGradient>
    <linearGradient id="floorg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#c19463"/>
      <stop offset="1" stop-color="#8f6540"/>
    </linearGradient>
    <radialGradient id="lampg" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="${C.lamp}" stop-opacity="0.5"/>
      <stop offset="0.6" stop-color="${C.lamp}" stop-opacity="0.14"/>
      <stop offset="1" stop-color="${C.lamp}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="vignette" cx="0.5" cy="0.45" r="0.75">
      <stop offset="0.55" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#3a2240" stop-opacity="0.18"/>
    </radialGradient>
  </defs>
  <rect x="0" y="0" width="1080" height="1350" fill="${C.wall}"/>
  <rect x="0" y="780" width="1080" height="40" fill="${C.wallShade}"/>
  <rect x="0" y="820" width="1080" height="530" fill="url(#floorg)"/>
  <g stroke="${INK}" stroke-opacity="0.12" stroke-width="3">
    <line x1="0" y1="900" x2="1080" y2="900"/>
    <line x1="0" y1="1010" x2="1080" y2="1010"/>
    <line x1="0" y1="1140" x2="1080" y2="1140"/>
    <line x1="260" y1="820" x2="180" y2="1350"/>
    <line x1="620" y1="820" x2="560" y2="1350"/>
    <line x1="900" y1="820" x2="860" y2="1350"/>
  </g>
  <line x1="0" y1="820" x2="1080" y2="820" stroke="${INK}" stroke-width="6"/>

  <!-- উত্তর-দিকের জানালা -->
  <g>
    <rect x="760" y="120" width="290" height="320" fill="url(#skyg)" stroke="${INK}" stroke-width="8"/>
    <rect x="760" y="120" width="290" height="320" fill="none" stroke="${INK}" stroke-width="8"/>
    <line x1="905" y1="120" x2="905" y2="440" stroke="${INK}" stroke-width="7"/>
    <line x1="760" y1="280" x2="1050" y2="280" stroke="${INK}" stroke-width="7"/>
    ${rain ? rainLines : stars}
    ${dusk ? `<circle cx="1000" cy="190" r="26" fill="#ffd98a" opacity="0.9"/>` : ""}
    <rect x="744" y="440" width="322" height="18" rx="4" fill="#a88259" stroke="${INK}" stroke-width="5"/>
    <path d="M 760,458 L 640,820 L 940,820 L 820,458 Z" fill="#cfe0ff" opacity="0.07"/>
  </g>

  <!-- ল্যাম্প + আলো -->
  <g>
    <ellipse cx="200" cy="300" rx="320" ry="300" fill="url(#lampg)"/>
    <rect x="186" y="200" width="28" height="420" rx="8" fill="#8a5a38" stroke="${INK}" stroke-width="5"/>
    <path d="M 168,200 L 252,200 L 238,150 L 182,150 Z" fill="#c9876a" stroke="${INK}" stroke-width="5"/>
    <ellipse cx="200" cy="150" rx="42" ry="16" fill="${C.lamp}"/>
    <circle cx="200" cy="150" r="20" fill="#fff3d0" opacity="0.9"/>
  </g>

  <!-- wall decor: ছবির ফ্রেম -->
  <g>
    <rect x="430" y="180" width="180" height="220" rx="6" fill="#f6efe2" stroke="${INK}" stroke-width="5"/>
    <rect x="452" y="204" width="136" height="124" fill="#9bb57a" stroke="${INK}" stroke-width="4"/>
    <path d="M 452,328 L 496,268 L 530,306 L 548,282 L 568,328 Z" fill="#6b8d5a"/>
    <circle cx="532" cy="238" r="13" fill="#f6c453"/>
    <path d="M 452,328 L 568,328" stroke="${INK}" stroke-width="4"/>
  </g>

  <!-- বিছানা -->
  <g>
    <rect x="60" y="560" width="240" height="90" rx="10" fill="#f1e7da" stroke="${INK}" stroke-width="5"/>
    <rect x="60" y="648" width="240" height="26" fill="#c9876a" stroke="${INK}" stroke-width="5"/>
    <rect x="80" y="596" width="120" height="46" rx="20" fill="#fffaf0" stroke="${INK}" stroke-width="5"/>
  </g>

  <rect x="0" y="0" width="1080" height="1350" fill="url(#vignette)"/>
  `;
}

// ──────────────────── চরিত্র ────────────────────
function charHeadwear(look, id) {
  if (id === "karim") {
    return `
    <path d="M -100,-395 Q -108,-520 -40,-528 Q 40,-532 108,-520 Q 100,-440 60,-400 Z" fill="${look.hairBack}" stroke="${INK}" stroke-width="5"/>
    <path d="M -96,-400 Q -104,-470 -50,-478" fill="none" stroke="${INK}" stroke-width="4"/>`;
  }
  // scarf (orna) — dadi & amina
  return `
  <path d="M -104,-400 Q -112,-500 -46,-512 Q 46,-516 106,-500 Q 110,-430 78,-396 Q 30,-430 -30,-430 Q -78,-430 -104,-400 Z" fill="${look.cloth}" stroke="${INK}" stroke-width="5"/>
  <path d="M -106,-410 Q -130,-470 -118,-540" fill="none" stroke="${look.cloth}" stroke-width="14" stroke-linecap="round"/>
  <path d="M 106,-410 Q 130,-470 118,-540" fill="none" stroke="${look.cloth}" stroke-width="14" stroke-linecap="round"/>`;
}

function charFace(look, emo) {
  const eyeY = -380;
  const eyeX = 40;
  const lid = Math.max(0, emo.lid);
  const eyeH = 26 - lid * 26;
  // brow: inner angle
  const browY = -420 + emo.browY;
  const browAng = emo.browAngle; // degrees, + inner-up, - inner-down
  const browL = `M ${-eyeX - 34} ${browY + 6} Q ${-eyeX} ${browY - browAng * 0.7} ${-eyeX + 30} ${browY + 4}`;
  const browR = `M ${eyeX - 30} ${browY + 4} Q ${eyeX} ${browY - browAng * 0.7} ${eyeX + 34} ${browY + 6}`;
  // mouth
  let mouth;
  if (emo.mouth === "smile") mouth = `<path d="M -26,-308 Q 0,-286 26,-308" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;
  else if (emo.mouth === "frown") mouth = `<path d="M -26,-298 Q 0,-320 26,-298" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;
  else if (emo.mouth === "o") mouth = `<ellipse cx="0" cy="-304" rx="13" ry="16" fill="${INK}"/>`;
  else mouth = `<path d="M -20,-303 Q 0,-297 20,-303" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;
  // blush
  const blush = emo.blush;
  const blushEl = `<ellipse cx="-66" cy="-352" rx="24" ry="12" fill="#e8788a" opacity="${blush}"/>
                   <ellipse cx="66" cy="-352" rx="24" ry="12" fill="#e8788a" opacity="${blush}"/>`;
  return `
  <ellipse cx="-66" cy="-352" rx="24" ry="12" fill="#e8788a" opacity="${blush}"/>
  <ellipse cx="66" cy="-352" rx="24" ry="12" fill="#e8788a" opacity="${blush}"/>
  <path d="${browL}" fill="none" stroke="${look.brow}" stroke-width="9" stroke-linecap="round"/>
  <path d="${browR}" fill="none" stroke="${look.brow}" stroke-width="9" stroke-linecap="round"/>
  <ellipse cx="${-eyeX}" cy="${eyeY}" rx="30" ry="${eyeH}" fill="#ffffff" stroke="${INK}" stroke-width="5"/>
  <ellipse cx="${eyeX}" cy="${eyeY}" rx="30" ry="${eyeH}" fill="#ffffff" stroke="${INK}" stroke-width="5"/>
  <circle cx="${-eyeX - 4}" cy="${eyeY + 2}" r="14" fill="${INK}"/>
  <circle cx="${eyeX - 4}" cy="${eyeY + 2}" r="14" fill="${INK}"/>
  <circle cx="${-eyeX - 9}" cy="${eyeY - 5}" r="4.5" fill="#fff"/>
  <circle cx="${eyeX - 9}" cy="${eyeY - 5}" r="4.5" fill="#fff"/>
  ${look.glasses ? `
  <circle cx="${-eyeX}" cy="${eyeY}" r="42" fill="none" stroke="${INK}" stroke-width="5"/>
  <circle cx="${eyeX}" cy="${eyeY}" r="42" fill="none" stroke="${INK}" stroke-width="5"/>
  <line x1="${-eyeX + 42}" y1="${eyeY}" x2="${eyeX - 42}" y2="${eyeY}" stroke="${INK}" stroke-width="5"/>
  <line x1="${-eyeX - 42}" y1="${eyeY - 4}" x2="${-eyeX - 72}" y2="${eyeY - 16}" stroke="${INK}" stroke-width="5"/>
  <line x1="${eyeX + 42}" y1="${eyeY - 4}" x2="${eyeX + 72}" y2="${eyeY - 16}" stroke="${INK}" stroke-width="5"/>` : ""}
  <path d="M -4,-368 L 4,-368 L 3,-356 L -3,-356 Z" fill="${INK}" opacity="0.5"/>
  ${mouth}
  ${look.moustache ? `<path d="M -22,-322 Q 0,-310 22,-322 Q 14,-316 0,-318 Q -14,-316 -22,-322 Z" fill="${INK}"/>` : ""}
  ${look.flower ? `<g transform="translate(86,-470)">
    <circle cx="0" cy="0" r="10" fill="#f26d7d" stroke="${INK}" stroke-width="4"/>
    <circle cx="0" cy="0" r="5" fill="#ffd98a"/>
    <path d="M 0,10 L 0,34" stroke="#6b8d5a" stroke-width="5"/>
    <path d="M 0,24 Q -14,20 -18,34" fill="#9bb57a" stroke="${INK}" stroke-width="4"/></g>` : ""}
  `;
}

function character(id, emotion, pose) {
  const look = LOOKS[id];
  const emo = EMOTIONS[emotion] || EMOTIONS.neutral;
  // বাম হাত উপরে (speak হলে স্পিকারের হাত উঠে)
  const armRaised = pose === "speak";
  const armR = armRaised ? -78 : -10;
  const armL = -14;
  // বুক / উপরের অংশ
  const torso = `
  <path d="M -74,-242 L 74,-242 L 92,-96 L -92,-96 Z" fill="${look.top}" stroke="${INK}" stroke-width="5"/>
  <path d="M -74,-242 L -30,-242 L -34,-180 L -58,-180 Z" fill="${look.topLight}" opacity="0.85"/>
  <rect x="-92" y="-96" width="184" height="22" rx="6" fill="${look.hem}" stroke="${INK}" stroke-width="5"/>`;
  // নিচের অংশ
  let bottom;
  if (look.bottom === "saree") {
    bottom = `
    <path d="M -92,-74 L 92,-74 L 120,-4 L -120,-4 Z" fill="${look.bottomColor}" stroke="${INK}" stroke-width="5"/>
    <path d="M -92,-74 L 92,-74" stroke="${look.hem}" stroke-width="6" opacity="0.8"/>
    <path d="M -60,-40 L 60,-40 M -70,-24 L 70,-24" stroke="${INK}" stroke-width="3" opacity="0.25"/>`;
  } else if (look.bottom === "dress") {
    bottom = `
    <path d="M -88,-74 L 88,-74 L 106,-8 L -106,-8 Z" fill="${look.bottomColor}" stroke="${INK}" stroke-width="5"/>
    <path d="M -40,-74 L 40,-74 M -52,-48 L 52,-48" stroke="${INK}" stroke-width="3" opacity="0.2"/>`;
  } else {
    bottom = `
    <path d="M -88,-74 L 88,-74 L 96,-30 L -96,-30 Z" fill="${look.bottomColor}" stroke="${INK}" stroke-width="5"/>
    <rect x="-96" y="-30" width="48" height="26" fill="${look.hem}" stroke="${INK}" stroke-width="5"/>
    <rect x="48" y="-30" width="48" height="26" fill="${look.hem}" stroke="${INK}" stroke-width="5"/>`;
  }
  // পা
  const legs = `
  <rect x="-62" y="-30" width="26" height="30" rx="6" fill="${look.skin}" stroke="${INK}" stroke-width="4"/>
  <rect x="36" y="-30" width="26" height="30" rx="6" fill="${look.skin}" stroke="${INK}" stroke-width="4"/>
  <rect x="-68" y="-6" width="38" height="16" rx="6" fill="${INK}"/>
  <rect x="30" y="-6" width="38" height="16" rx="6" fill="${INK}"/>`;
  // হাত
  const armSeg = (x, rot, len) => `
  <g transform="translate(${x},-238) rotate(${rot})">
    <rect x="-9" y="0" width="18" height="${len}" rx="9" fill="${look.skin}" stroke="${INK}" stroke-width="4"/>
    <circle cx="0" cy="${len}" r="11" fill="${look.skin}" stroke="${INK}" stroke-width="4"/>
  </g>`;
  const arms = armSeg(-52, armL, 110) + armSeg(52, armR, 120);
  // দাদির ঘুঁটি
  const cane = look.cane ? `
  <line x1="60" y1="-120" x2="74" y2="2" stroke="#8a5a38" stroke-width="9" stroke-linecap="round"/>
  <circle cx="60" cy="-122" r="12" fill="#8a5a38" stroke="${INK}" stroke-width="4"/>` : "";

  return `
  <g>
    <!-- shadow -->
    <ellipse cx="0" cy="2" rx="110" ry="16" fill="${C.shadow}"/>
    ${legs}
    ${bottom}
    ${torso}
    ${arms}
    ${cane}
    <ellipse cx="0" cy="-345" rx="100" ry="108" fill="${look.skin}" stroke="${INK}" stroke-width="5"/>
    ${charHeadwear(look, id)}
    <ellipse cx="0" cy="-345" rx="100" ry="108" fill="none" stroke="${INK}" stroke-width="5"/>
    ${charFace(look, emo)}
  </g>`;
}

// ──────────────────── কথোপকথন বুবল ────────────────────
function speechBubble(lines, name, nameColor, anchorX, anchorY) {
  const fs = 29;
  const lineH = 42;
  const padX = 34, padY = 26;
  const w = Math.max(...lines.map((l) => [...l].reduce((a, c) => a + (/[খগহজঢচছময়শসহ]/.test(c) ? 0.62 : 0.54) * fs, 0))) + padX * 2;
  const h = lines.length * lineH + padY * 2;
  const bx = anchorX - w / 2;
  const by = anchorY - h - 60;
  // টেইল স্পিকারের দিকে
  const tail = `<path d="M ${anchorX - 26} ${by + h - 2} L ${anchorX} ${by + h + 42} L ${anchorX + 26} ${by + h - 2} Z" fill="${C.paper}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
  const text = lines.map((l, i) =>
    `<text x="${bx + w / 2}" y="${by + padY + 24 + i * lineH}" font-family="Hind Siliguri" font-size="${fs}" font-weight="600" fill="${INK}" text-anchor="middle">${esc(l)}</text>`
  ).join("");
  const pill = `
    <g transform="translate(${bx + 18}, ${by - 16})">
      <rect x="0" y="0" width="${name.length * 20 + 26}" height="34" rx="17" fill="${nameColor}" stroke="${INK}" stroke-width="4"/>
      <text x="${(name.length * 20 + 26) / 2}" y="23" font-family="Hind Siliguri" font-size="20" font-weight="700" fill="${C.paper}" text-anchor="middle">${esc(name)}</text>
    </g>`;
  return `<g>${tail}<rect x="${bx}" y="${by}" width="${w}" height="${h}" rx="38" fill="${C.paper}" stroke="${INK}" stroke-width="5"/>${pill}${text}</g>`;
}

// ──────────────────── পুরো পোস্টার কম্পোজ ────────────────────
export function composePost(idea, names, colors) {
  const spk = idea.who;
  const lst = idea.to;
  // দৃশ্যের স্থান: স্পিকার ডানে, শ্রোতা বামে
  const spkX = 700, lstX = 360;
  const footY = 800;
  const spkScale = 0.92, lstScale = 0.86;

  const spkName = names[spk], lstName = names[lst];
  const spkColor = colors[spk];

  // বুবল লাইন
  const bubbleLines = wrapText(idea.bubble, 440, 29);
  // হেডিং লাইন
  const headlineLines = wrapText(idea.headline, 950, 56);

  const tag = `<g transform="translate(48,52)">
    <rect x="0" y="0" width="330" height="54" rx="27" fill="${INK}" opacity="0.88"/>
    <text x="165" y="35" font-family="Hind Siliguri" font-size="24" font-weight="600" fill="${C.paper}" text-anchor="middle">চায়া-কাট · ভাব</text>
  </g>`;

  // স্পিকারের দিকে হাত দিয়ে interaction
  const spkChar = character(spk, idea.eSpk, "speak");
  const lstChar = character(lst, idea.eLst, "listen");

  // হেডিং + CTA এর জন্য ক্রিম কার্ড (ভাইরাল ফরম্যাট, উচ্চ contrast)
  const card = `<g>
    <rect x="70" y="872" width="940" height="428" rx="36" fill="${C.paper}" stroke="${INK}" stroke-width="5"/>
    <rect x="70" y="872" width="940" height="428" rx="36" fill="none" stroke="${INK}" stroke-width="5"/>
    <rect x="78" y="880" width="924" height="412" rx="30" fill="none" stroke="${INK}" stroke-opacity="0.25" stroke-width="3"/>
  </g>`;

  const cta = `<g transform="translate(290,1216)">
    <rect x="0" y="0" width="500" height="76" rx="38" fill="#3f81d5" stroke="#154285" stroke-width="5"/>
    <text x="250" y="49" font-family="Hind Siliguri" font-size="34" font-weight="700" fill="#ffffff" text-anchor="middle">ভাবুন · কমেন্ট করুন</text>
  </g>`;

  const headline = headlineLines.map((l, i) =>
    `<text x="540" y="${942 + i * 74}" font-family="Hind Siliguri" font-size="54" font-weight="700" fill="${INK}" text-anchor="middle">${esc(l)}</text>`
  ).join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350">
  ${roomBackground(idea.scene)}
  ${tag}
  <g transform="translate(${lstX},${footY}) scale(${lstScale})">${lstChar}</g>
  <g transform="translate(${spkX},${footY}) scale(${spkScale})">${spkChar}</g>
  ${speechBubble(bubbleLines, spkName, spkColor, spkX, footY - 380 * spkScale)}
  ${card}
  ${headline}
  ${cta}
  </svg>`;
}
