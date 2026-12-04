import React from "react";
import { random } from "remotion";
import { C, H, W } from "./theme";
import { FONT } from "./fonts";
import { LINES } from "./director";
import type { InsKind } from "./story";

const INK = C.ink;
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const seg = (t: number, a: number, b: number) => cl((t - a) / (b - a));

const Txt: React.FC<{ x: number; y: number; size: number; fill?: string; anchor?: "start" | "middle" | "end"; weight?: number; children: React.ReactNode; opacity?: number }> = ({ x, y, size, fill = INK, anchor = "start", weight = 600, children, opacity }) => (
  <text x={x} y={y} fontFamily={FONT} fontWeight={weight} fontSize={size} fill={fill} textAnchor={anchor} opacity={opacity}>{children}</text>
);

const PhoneShell: React.FC<{ children: React.ReactNode; t: number; f: number; rain?: boolean; glow?: string }> = ({ children, t, f, rain, glow = "#9fd0e8" }) => {
  const sway = Math.sin(f / 26) * 5;
  return (
    <g>
      <rect x={-400} y={-300} width={2720} height={1700} fill="#2b1d33" />
      <circle cx={960} cy={540} r={620} fill={glow} opacity={0.08} />
      {rain && Array.from({ length: 36 }).map((_, i) => {
        const x = random(`ir${i}`) * 1920; const y = ((f * (14 + random(`is${i}`) * 8) + random(`iy${i}`) * 1200) % 1300) - 100;
        return <line key={i} x1={x} y1={y} x2={x - 8} y2={y + 34} stroke="#cfe0ff" strokeWidth={2.5} opacity={0.18} />;
      })}
      <g transform={`translate(0,${sway}) rotate(${Math.sin(f / 40) * 0.8},960,540) scale(${1 + t * 0.05})`} style={{ transformOrigin: "960px 540px" }}>
        <rect x={730} y={116} width={480} height={880} rx={58} fill="#1d1d2b" stroke={INK} strokeWidth={9} transform="translate(12,14)" opacity={0.35} />
        <rect x={720} y={100} width={480} height={880} rx={58} fill="#2b2f3e" stroke={INK} strokeWidth={9} />
        <rect x={740} y={122} width={440} height={836} rx={40} fill="#0f1220" />
        <rect x={900} y={134} width={120} height={22} rx={11} fill={INK} />
        {children}
      </g>
    </g>
  );
};

const Bn = (s: string) => s.replace(/[0-9]/g, (d) => "০১২৩৪৫৬৭৮৯"[+d]);

const Avatar: React.FC<{ cx: number; cy: number; r: number }> = ({ cx, cy, r }) => (
  <g>
    <circle cx={cx} cy={cy} r={r} fill="#d9a679" stroke={INK} strokeWidth={5} />
    <path d={`M ${cx - r * 0.9},${cy - r * 0.2} C ${cx - r},${cy - r * 1.3} ${cx + r},${cy - r * 1.3} ${cx + r * 0.9},${cy - r * 0.2} C ${cx + r * 0.5},${cy - r * 0.7} ${cx - r * 0.5},${cy - r * 0.7} ${cx - r * 0.9},${cy - r * 0.2} Z`} fill="#2b1d33" stroke={INK} strokeWidth={4} />
    <circle cx={cx - r * 0.35} cy={cy + r * 0.05} r={r * 0.1} fill={INK} /><circle cx={cx + r * 0.35} cy={cy + r * 0.05} r={r * 0.1} fill={INK} />
    <path d={`M ${cx - r * 0.3},${cy + r * 0.45} Q ${cx},${cy + r * 0.65} ${cx + r * 0.3},${cy + r * 0.45}`} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
  </g>
);

const wrap = (text: string, n: number) => {
  const out: string[] = []; let cur = "";
  for (const w of text.split(" ")) { if ([...(cur + " " + w)].length > n && cur) { out.push(cur); cur = w; } else cur = cur ? cur + " " + w : w; }
  if (cur) out.push(cur);
  return out;
};

export const Insert: React.FC<{ kind: InsKind; t: number; f: number }> = ({ kind, t, f }) => {
  const pulse = 0.5 + 0.5 * Math.sin(f / 5);
  switch (kind) {
    case "scar": {
      const draw = ease(seg(t, 0.1, 0.6));
      return (
        <g>
          <rect x={-400} y={-300} width={2720} height={1700} fill="#ece7da" />
          <path d="M -400,820 Q 400,700 1200,780 T 2320,700 V 1400 H -400 Z" fill="#dcd5c4" opacity={0.7} />
          <path d="M -400,300 Q 500,380 1100,260 T 2320,340" stroke={INK} strokeWidth={4} opacity={0.12} fill="none" />
          <g transform="translate(0,0) rotate(-8,960,540)">
            <path d="M 80,880 L 900,590" stroke={INK} strokeWidth={196} strokeLinecap="round" />
            <path d="M 80,880 L 900,590" stroke="#c99468" strokeWidth={178} strokeLinecap="round" />
            <ellipse cx={1090} cy={540} rx={170} ry={118} fill="#c99468" stroke={INK} strokeWidth={9} transform="rotate(-18,1090,540)" />
            {[[1230, 430, -48], [1280, 500, -26], [1285, 575, -4], [1240, 640, 20]].map(([x, y, a], i) => (
              <rect key={i} x={x - 20} y={y - 28} width={150} height={56} rx={28} fill="#c99468" stroke={INK} strokeWidth={8} transform={`rotate(${a},${x},${y})`} />
            ))}
            <ellipse cx={1010} cy={650} rx={90} ry={44} fill="#c99468" stroke={INK} strokeWidth={8} transform="rotate(38,1010,650)" />
            <path d="M 300,820 Q 560,700 800,640" stroke={INK} strokeWidth={4} opacity={0.2} fill="none" />
            {/* the burn mark on the wrist */}
            <g transform="translate(880,606)">
              <path d="M -60,-30 Q -20,-70 28,-52 Q 74,-30 56,16 Q 40,56 -16,48 Q -66,34 -60,-30 Z" fill="#b9525a" stroke={INK} strokeWidth={5} strokeDasharray="800" strokeDashoffset={800 * (1 - draw)} opacity={0.4 + draw * 0.6} />
              <path d="M -30,-10 q 20,-20 44,-4 M -20,16 q 20,10 40,-6 M -4,-30 q 10,20 4,50" stroke="#7d2f3a" strokeWidth={4} fill="none" opacity={draw} />
              <circle r={90 + pulse * 18} fill="none" stroke="#d9503f" strokeWidth={5} opacity={0.5 * draw} strokeDasharray="14 12" />
            </g>
          </g>
        </g>
      );
    }
    case "tinbox": {
      const open = ease(seg(t, 0.15, 0.55));
      return (
        <g>
          <rect x={-400} y={-300} width={2720} height={1700} fill="#4a3a30" />
          <rect x={-400} y={780} width={2720} height={400} fill="#6e4a32" />
          <circle cx={960} cy={560} r={560} fill="#ffd98a" opacity={0.14} />
          <g transform="translate(960,700) scale(1.45)">
            <rect x={-330} y={-170} width={660} height={300} rx={14} fill="#8d9097" stroke={INK} strokeWidth={9} />
            <rect x={-300} y={-140} width={600} height={240} rx={8} fill="#2b1d33" />
            {/* money and the school-admission slip */}
            {[0, 1, 2, 3].map((i) => (
              <g key={i} transform={`translate(${-210 + i * 40},${-80 + (i % 2) * 14}) rotate(${-8 + i * 5})`}>
                <rect width={190} height={90} rx={6} fill={["#b9d98a", "#e8d48a", "#b9d98a", "#d9b98a"][i]} stroke={INK} strokeWidth={4} />
                <circle cx={95} cy={45} r={24} fill="none" stroke={INK} strokeWidth={3} opacity={0.5} />
                <text x={20} y={34} fontFamily={FONT} fontWeight={700} fontSize={26} fill={INK}>৳ {["১০০", "৫০০", "১০০", "২০০"][i]}</text>
              </g>
            ))}
            <circle cx={200} cy={0} r={22} fill="#e3b04b" stroke={INK} strokeWidth={4} /><circle cx={250} cy={30} r={20} fill="#e3b04b" stroke={INK} strokeWidth={4} />
            <path d="M -280,60 H -140 M -280,84 H -190" stroke="#fffaf0" strokeWidth={5} opacity={0.0} />
            <g transform={`translate(0,-170) scale(1,${1 - open * 0.0}) rotate(${-open * 108},-330,0)`} style={{ transformOrigin: "-330px 0px" }}>
              <rect x={-330} y={-70} width={660} height={74} rx={14} fill="#a7aab1" stroke={INK} strokeWidth={9} />
              <circle cx={0} cy={-30} r={11} fill="#e3a83b" stroke={INK} strokeWidth={4} />
              <path d="M -280,-50 l 30,18 M 120,-52 l 24,24 M -60,-20 l 34,-10" stroke="#9a5a3a" strokeWidth={6} opacity={0.7} />
            </g>
          </g>
          <Txt x={960} y={170} size={52} fill="#fffaf0" anchor="middle" opacity={seg(t, 0.4, 0.7)}>স্কুলে ভর্তি আর দোকানের অগ্রিম</Txt>
        </g>
      );
    }
    case "phone:missed": {
      const n = t < 0.33 ? 1 : t < 0.66 ? 2 : 3;
      return (
        <PhoneShell t={t} f={f} rain>
          <rect x={740} y={122} width={440} height={836} rx={40} fill="#27345a" />
          <Txt x={960} y={230} size={36} fill="#cfe0ff" anchor="middle">রাত {Bn("10:3" + (n - 1))}</Txt>
          {[0, 1, 2].map((i) => <circle key={i} cx={960} cy={440} r={110 + i * 46 + ((f * 2 + i * 14) % 46)} fill="none" stroke="#6bb3a8" strokeWidth={4} opacity={0.5 - i * 0.12} />)}
          <Avatar cx={960} cy={440} r={90} />
          <Txt x={960} y={640} size={60} fill="#fffaf0" anchor="middle" weight={700}>ছোট ভাই</Txt>
          <Txt x={960} y={706} size={36} fill="#cfe0ff" anchor="middle">{n === 3 ? "ফোন আসছে…" : "মিসড কল"}</Txt>
          <g transform="translate(960,820)">
            <rect x={-150} y={-60} width={300} height={90} rx={45} fill={n === 3 ? "#2f9a6a" : "#d9503f"} stroke={INK} strokeWidth={5} transform={`scale(${1 + pulse * 0.05})`} />
            <Txt x={0} y={-2} size={42} fill="#fff" anchor="middle" weight={700}>{n === 3 ? "ধরো" : `মিসড কল (${Bn(String(n))})`}</Txt>
          </g>
        </PhoneShell>
      );
    }
    case "phone:type": {
      const msg = LINES[89].text;
      const k = Math.floor(cl(t * 1.15) * [...msg].length);
      const shown = [...msg].slice(0, k).join("");
      const rows = wrap(shown, 17);
      return (
        <PhoneShell t={t} f={f} glow="#bfe6ff">
          <rect x={740} y={122} width={440} height={836} rx={40} fill="#e9e3d6" />
          <rect x={740} y={122} width={440} height={130} rx={40} fill="#2f7f7a" />
          <rect x={740} y={200} width={440} height={52} fill="#2f7f7a" />
          <Avatar cx={800} cy={204} r={34} />
          <Txt x={850} y={216} size={34} fill="#fff" weight={700}>ছোট ভাই</Txt>
          <g transform="translate(770,300)">
            <rect x={0} y={0} width={380} height={Math.max(90, rows.length * 48 + 40)} rx={26} fill="#fffaf0" stroke={INK} strokeWidth={4} />
            {rows.map((r, i) => <Txt key={i} x={22} y={46 + i * 48} size={32}>{r}</Txt>)}
            {Math.floor(f / 8) % 2 === 0 && <rect x={22 + (rows.length ? [...rows[rows.length - 1]].length * 17.5 : 0)} y={20 + Math.max(0, rows.length - 1) * 48} width={4} height={36} fill={INK} />}
          </g>
          <rect x={760} y={880} width={310} height={56} rx={28} fill="#fffaf0" stroke={INK} strokeWidth={4} />
          <circle cx={1120} cy={908} r={30} fill="#2f7f7a" stroke={INK} strokeWidth={4} transform={`scale(${1})`} />
          <path d="M 1108,894 L 1136,908 L 1108,922 L 1114,908 Z" fill="#fff" />
        </PhoneShell>
      );
    }
    case "phone:recv": {
      const msg = LINES[89].text;
      const slide = ease(seg(t, 0.05, 0.25));
      const dim = seg(t, 0.8, 1);
      return (
        <PhoneShell t={t} f={f} glow="#bfe6ff">
          <rect x={740} y={122} width={440} height={836} rx={40} fill="#1d2a52" />
          <Txt x={960} y={330} size={120} fill="#fffaf0" anchor="middle" weight={500}>{Bn("10:42")}</Txt>
          <Txt x={960} y={394} size={34} fill="#cfe0ff" anchor="middle">বৃহস্পতিবার · রাত</Txt>
          <g transform={`translate(0,${(1 - slide) * -240})`} opacity={slide}>
            <rect x={764} y={470} width={392} height={190} rx={28} fill="#fffaf0" stroke={INK} strokeWidth={4} />
            <Avatar cx={812} cy={520} r={26} />
            <Txt x={852} y={528} size={30} weight={700}>ছোট ভাই</Txt>
            {wrap(msg, 20).slice(0, 3).map((r, i) => <Txt key={i} x={786} y={582 + i * 36} size={28}>{r}{i === 2 ? "…" : ""}</Txt>)}
          </g>
          <rect x={740} y={122} width={440} height={836} rx={40} fill="#000" opacity={dim * 0.75} />
        </PhoneShell>
      );
    }
    case "phone:log":
      return (
        <PhoneShell t={t} f={f} rain>
          <rect x={740} y={122} width={440} height={836} rx={40} fill="#f3eee2" />
          <Txt x={780} y={210} size={44} weight={700}>সাম্প্রতিক</Txt>
          {[["ছোট ভাই", "মিসড কল · রাত ১০:৩০", "#d9503f"], ["ছোট ভাই", "মিসড কল · রাত ১০:৩১", "#d9503f"], ["ছোট ভাই", "মিসড কল · রাত ১০:৩২", "#d9503f"], ["ছোট ভাই", "মেসেজ · “একটু ট্যাকা পাঠাস”", "#6b6b78"]].map(([a, b, c], i) => {
            const o = seg(t, i * 0.15, i * 0.15 + 0.2);
            return (
              <g key={i} transform={`translate(0,${300 + i * 130})`} opacity={o}>
                <Avatar cx={810} cy={0} r={34} />
                <Txt x={870} y={-4} size={36} fill={c as string} weight={700}>{a}</Txt>
                <Txt x={870} y={36} size={26} fill="#5b5266">{b}</Txt>
                <path d="M 780,70 H 1150" stroke={INK} strokeWidth={2} opacity={0.2} />
              </g>
            );
          })}
        </PhoneShell>
      );
    case "phone:saved":
      return (
        <PhoneShell t={t} f={f} rain>
          <rect x={740} y={122} width={440} height={836} rx={40} fill="#f3eee2" />
          <Avatar cx={960} cy={340} r={110} />
          <Txt x={960} y={540} size={64} anchor="middle" weight={700}>ছোট ভাই</Txt>
          <Txt x={960} y={604} size={40} anchor="middle" fill="#5b5266">০১৭XX-XXXXXX</Txt>
          <g transform="translate(960,740)">
            <circle cx={-110} r={52} fill="#2f9a6a" stroke={INK} strokeWidth={5} /><circle cx={110} r={52} fill="#6bb3a8" stroke={INK} strokeWidth={5} />
            <path d="M -126,-14 q 6,-8 14,0 l 6,12 q -4,8 -8,10 q 6,16 20,20 q 2,-4 10,-8 l 12,6 q 8,8 -4,18 q -40,10 -64,-36 Z" fill="#fff" transform="scale(0.8) translate(-20,0)" />
            <rect x={90} y={-16} width={40} height={32} rx={6} fill="#fff" />
          </g>
          <Txt x={960} y={880} size={32} anchor="middle" fill="#5b5266" opacity={seg(t, 0.4, 0.7)}>নম্বরটা বদলায় নাই</Txt>
        </PhoneShell>
      );
    case "phone:calling": {
      return (
        <PhoneShell t={t} f={f} rain glow="#6bb3a8">
          <rect x={740} y={122} width={440} height={836} rx={40} fill="#1f2c4d" />
          {[0, 1, 2].map((i) => <circle key={i} cx={960} cy={400} r={104 + i * 46 + ((f * 1.6 + i * 15) % 46)} fill="none" stroke="#6bb3a8" strokeWidth={4} opacity={0.5 - i * 0.12} />)}
          <Avatar cx={960} cy={400} r={92} />
          <Txt x={960} y={590} size={62} fill="#fffaf0" anchor="middle" weight={700}>ছোট ভাই</Txt>
          <Txt x={960} y={652} size={36} fill="#cfe0ff" anchor="middle">ফোন করছে…</Txt>
          <g transform="translate(0,800)">
            <circle cx={830} r={58} fill="#d9503f" stroke={INK} strokeWidth={5} />
            <circle cx={1090} r={58 + pulse * 6} fill="#2f9a6a" stroke={INK} strokeWidth={5} />
            <path d="M 1070,-14 q 6,-8 14,0 l 8,14 q -4,8 -8,10 q 6,16 20,20 q 2,-4 10,-8 l 12,6 q 8,8 -4,18 q -40,10 -64,-36 Z" fill="#fff" transform="translate(-14,-8)" />
            <path d="M 806,0 h 48" stroke="#fff" strokeWidth={9} strokeLinecap="round" />
          </g>
        </PhoneShell>
      );
    }
    case "sandals":
      return (
        <g>
          <rect x={-400} y={-300} width={2720} height={1700} fill="#cbb08a" />
          <rect x={-400} y={-300} width={2720} height={600} fill="#d9bf9a" />
          <rect x={-400} y={620} width={2720} height={800} fill="#9a7650" />
          <rect x={300} y={560} width={1320} height={70} fill="#7a5a3c" stroke={INK} strokeWidth={8} />
          <path d="M 300,630 H 1620" stroke="#fff" strokeWidth={4} opacity={0.2} />
          <g transform="translate(960,800)">
            {[-1, 1].map((s) => (
              <g key={s} transform={`translate(${s * 150},${s * 14}) rotate(${s * 7})`}>
                <path d="M -70,-190 Q -112,-40 -90,110 Q -40,150 40,120 Q 100,-30 70,-190 Q 0,-230 -70,-190 Z" fill="#a8553a" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
                <path d="M -60,-170 Q -90,-40 -76,90 Q -40,120 30,100 Q 80,-30 60,-170" fill="none" stroke="#7a3a28" strokeWidth={5} opacity={0.5} />
                <path d="M -64,-110 Q 0,-176 66,-110 L 50,-72 Q 0,-130 -50,-72 Z" fill="#e8d9b8" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
                <circle cx={0} cy={110} r={0} />
                <path d="M -50,40 l 20,-12 M 20,80 l 24,-14" stroke="#e8d9b8" strokeWidth={4} opacity={0.4} />
              </g>
            ))}
          </g>
          {Array.from({ length: 16 }).map((_, i) => <circle key={i} cx={random(`dm${i}`) * 1920} cy={((f * (0.4 + random(`dn${i}`)) + random(`do${i}`) * 1100) % 1100)} r={3 + random(`dp${i}`) * 3} fill="#fff7d6" opacity={0.35} />)}
          <circle cx={1600} cy={200} r={700} fill="#fff0c0" opacity={0.12} />
        </g>
      );
    case "plate":
      return (
        <g>
          <rect x={-400} y={-300} width={2720} height={1700} fill="#8a6a4a" />
          <rect x={200} y={140} width={1520} height={840} rx={20} fill="#d6b56a" stroke={INK} strokeWidth={8} />
          {Array.from({ length: 11 }).map((_, i) => <path key={i} d={`M 200,${190 + i * 76} H 1720`} stroke="#a9873c" strokeWidth={6} opacity={0.7} />)}
          {[[620, 570, 1.0, 0.55], [1280, 560, 1.12, 1.0]].map(([x, y, s, h], i) => (
            <g key={i} transform={`translate(${x},${y}) scale(${s})`}>
              <ellipse cx={0} cy={36} rx={270} ry={92} fill="#b9bdc4" stroke={INK} strokeWidth={9} />
              <ellipse cx={0} cy={20} rx={238} ry={74} fill="#dfe3e8" stroke={INK} strokeWidth={5} />
              <path d={`M -150,10 Q 0,${-150 * (h as number) - 20} 150,10 Q 0,60 -150,10 Z`} fill="#fffaf0" stroke={INK} strokeWidth={6} />
              {[0, 1, 2, 3, 4, 5].map((k) => <circle key={k} cx={-90 + k * 36} cy={-30 - ((k * 23) % 40) * (h as number)} r={7} fill="#f1ead8" />)}
              <ellipse cx={170} cy={30} rx={58} ry={26} fill="#e3a83b" stroke={INK} strokeWidth={5} opacity={0.9} />
              {[0, 1, 2].map((k) => <path key={k} d={`M ${-40 + k * 40},-${90 * (h as number)} q -12,-30 0,-60 q 14,-26 0,-50`} stroke="#fff" strokeWidth={6} opacity={0.5 * (0.5 + 0.5 * Math.sin(f / 9 + k + i))} fill="none" strokeLinecap="round" />)}
            </g>
          ))}
          <g transform="translate(1040,340)"><path d="M -34,0 H 34 L 28,110 H -28 Z" fill="#cfe9f5" stroke={INK} strokeWidth={5} opacity={0.9} /><path d="M -30,40 H 30" stroke="#8fb4e8" strokeWidth={3} /></g>
        </g>
      );
    case "notebook": {
      const txt = LINES[182].text;
      const k = Math.floor(seg(t, 0.04, 0.9) * [...txt].length);
      const rows = wrap([...txt].slice(0, k).join(""), 30);
      return (
        <g>
          <rect x={-400} y={-300} width={2720} height={1700} fill="#8a6a4a" />
          <g transform="translate(960,560) rotate(-2)">
            <rect x={-760} y={-470} width={1520} height={940} rx={16} fill="#fffaf0" stroke={INK} strokeWidth={9} />
            <rect x={-760} y={-470} width={150} height={940} rx={16} fill="#f1e2c0" stroke={INK} strokeWidth={9} />
            {Array.from({ length: 9 }).map((_, i) => <path key={i} d={`M -590,${-300 + i * 90} H 720`} stroke="#6b8bb5" strokeWidth={3} opacity={0.6} />)}
            <path d="M -580,-470 V 470" stroke="#d9503f" strokeWidth={3} opacity={0.5} />
            <Txt x={-560} y={-370} size={52} fill="#a14f63" weight={700}>রচনা: আমার আব্বা</Txt>
            {rows.map((r, i) => <Txt key={i} x={-560} y={-232 + i * 90 - 8} size={50} fill="#2b3a6b" weight={500}>{r}</Txt>)}
            <g transform={`translate(${rows.length ? -560 + [...rows[rows.length - 1]].length * 29 : -560},${-232 + Math.max(0, rows.length - 1) * 90 + 10}) rotate(35)`}>
              <rect x={0} y={-8} width={150} height={16} rx={4} fill="#e3a83b" stroke={INK} strokeWidth={4} />
              <path d="M 0,-8 L -26,0 L 0,8 Z" fill="#f1e2c0" stroke={INK} strokeWidth={3} /><path d="M -26,0 l 8,0" stroke={INK} strokeWidth={4} />
            </g>
          </g>
        </g>
      );
    }
    case "sign": {
      const p = ease(seg(t, 0.2, 0.8));
      return (
        <g>
          <rect x={-400} y={-300} width={2720} height={1700} fill="#7a6a58" />
          <g transform="translate(960,560) rotate(2)">
            <rect x={-560} y={-430} width={1120} height={860} fill="#fffaf0" stroke={INK} strokeWidth={8} />
            <rect x={-560} y={-430} width={1120} height={100} fill="#2f7f7a" stroke={INK} strokeWidth={8} />
            <Txt x={0} y={-362} size={52} fill="#fffaf0" anchor="middle" weight={700}>লাশ শনাক্তকরণ ফরম</Txt>
            {[0, 1, 2, 3].map((i) => <path key={i} d={`M -480,${-230 + i * 80} H 480`} stroke={INK} strokeWidth={3} opacity={0.4} />)}
            {[0, 1, 2].map((i) => <rect key={i} x={-480} y={-262 + i * 80} width={260 + i * 90} height={14} rx={4} fill={INK} opacity={0.22} />)}
            <Txt x={-480} y={200} size={36} fill="#5b5266">শনাক্তকারীর স্বাক্ষর:</Txt>
            <path d="M -200,260 H 440" stroke={INK} strokeWidth={4} />
            <path d="M -170,240 q 40,-90 70,-10 q 20,30 50,-50 q 20,60 60,0 q 40,-40 80,10 q 40,30 90,-30 M -160,258 q 150,16 300,-4" stroke="#2b3a6b" strokeWidth={7} fill="none" strokeLinecap="round" strokeDasharray="1100" strokeDashoffset={1100 * (1 - p)} />
            <g transform={`translate(${-170 + p * 340},${240 - Math.sin(p * 20) * 14}) rotate(24)`}>
              <rect x={0} y={-9} width={190} height={18} rx={6} fill="#1d1d2b" stroke={INK} strokeWidth={4} />
              <path d="M 0,-9 L -30,0 L 0,9 Z" fill="#c9c9c9" stroke={INK} strokeWidth={3} />
              <circle cx={50} cy={0} r={0} />
            </g>
          </g>
        </g>
      );
    }
  }
  return <rect width={W} height={H} fill="#000" />;
};
