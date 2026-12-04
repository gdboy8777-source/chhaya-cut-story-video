import React from "react";
import { random } from "remotion";
import { C } from "./theme";
import { Entry, IMPACT_FRAME, PF } from "./director";
import { FONT } from "./fonts";
import { Box, Clock, Hen, INK, Leaf, Rain, SKY, Window } from "./RoomKit";

type RP = { f: number; e: Entry };

const Ground: React.FC<{ id: string; y: number; a: string; b: string }> = ({ id, y, a, b }) => (
  <g>
    <defs>
      <linearGradient id={`gr-${id}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={a} />
        <stop offset="1" stopColor={b} />
      </linearGradient>
    </defs>
    <rect x={-400} y={y} width={2720} height={900} fill={`url(#gr-${id})`} />
    <line x1={-400} x2={2320} y1={y} y2={y} stroke={INK} strokeWidth={5} opacity={0.7} />
  </g>
);

const Sky: React.FC<{ id: string; tod: keyof typeof SKY; h?: number }> = ({ id, tod, h = 720 }) => {
  const [a, b] = SKY[tod];
  return (
    <g>
      <defs>
        <linearGradient id={`sky-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </linearGradient>
      </defs>
      <rect x={-400} y={-400} width={2720} height={h + 400} fill={`url(#sky-${id})`} />
    </g>
  );
};

const Banana: React.FC<{ x: number; y: number; s?: number; f: number; col?: string }> = ({ x, y, s = 1, f, col = "#5f8352" }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M -14,0 Q -10,-140 -6,-230 H 8 Q 12,-140 16,0 Z" fill="#7b8c4f" stroke={INK} strokeWidth={5} />
    {[-70, -35, 0, 35, 70].map((a, i) => (
      <g key={i} transform={`translate(0,-230) rotate(${a + Math.sin(f / 30 + i) * 3})`}>
        <path d="M 0,0 Q 20,-90 -6,-190 Q -50,-110 0,0 Z" fill={i % 2 ? col : "#6f9a5c"} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
        <path d="M 0,0 Q -4,-90 -6,-186" stroke={INK} strokeWidth={2.5} fill="none" opacity={0.5} />
      </g>
    ))}
  </g>
);

// ═════════════ morgue / police identification room ═════════════
export const MorgueBack: React.FC<RP> = ({ f }) => {
  const flick = Math.sin(f / 3.1) * Math.sin(f / 11) > 0.93 ? 0.6 : 1;
  return (
    <g>
      <rect x={-400} y={-300} width={2720} height={1000} fill="#cdd8cd" />
      <rect x={-400} y={330} width={2720} height={370} fill="#e7ebe4" />
      <g stroke={INK} strokeOpacity={0.16} strokeWidth={2.5}>
        {Array.from({ length: 36 }).map((_, i) => <line key={i} x1={-400 + i * 80} y1={330} x2={-400 + i * 80} y2={700} />)}
        {[330, 410, 490, 570, 640].map((y) => <line key={y} x1={-400} x2={2320} y1={y} y2={y} />)}
      </g>
      <rect x={-400} y={322} width={2720} height={14} fill="#8aa393" stroke={INK} strokeWidth={4} />
      <rect x={-400} y={700} width={2720} height={700} fill="#9aa5a2" />
      <g stroke={INK} strokeOpacity={0.18} strokeWidth={3}>
        {[760, 840, 940, 1060, 1200].map((y) => <line key={y} x1={-400} x2={2320} y1={y} y2={y} />)}
        {Array.from({ length: 22 }).map((_, i) => <line key={i} x1={960 + (-1500 + i * 150) * 0.5} y1={700} x2={-1500 + i * 150} y2={1400} />)}
      </g>
      <line x1={-400} x2={2320} y1={700} y2={700} stroke={INK} strokeWidth={6} />
      {/* fluorescent tubes */}
      {[420, 1000, 1580].map((x) => (
        <g key={x}>
          <rect x={x - 130} y={30} width={260} height={20} rx={8} fill="#f6fff0" stroke={INK} strokeWidth={5} opacity={flick} />
          <path d={`M ${x - 150},50 L ${x - 330},330 H ${x + 330} L ${x + 150},50 Z`} fill="#f6fff0" opacity={0.07 * flick} />
        </g>
      ))}
      <Clock x={1280} y={170} h={7} m={50} r={48} />
      {/* notice board */}
      <g>
        <Box x={980} y={130} w={230} h={150} fill="#a07a52" r={5} />
        <rect x={992} y={142} width={206} height={126} fill="#c9b08a" stroke={INK} strokeWidth={3} />
        {[0, 1, 2].map((i) => <rect key={i} x={1004 + i * 64} y={156 + (i % 2) * 18} width={52} height={70} fill="#fffaf0" stroke={INK} strokeWidth={3} transform={`rotate(${(i - 1) * 4},${1030 + i * 64},190)`} />)}
      </g>
      {/* door */}
      <g>
        <rect x={1640} y={190} width={210} height={512} fill="#7a8a86" stroke={INK} strokeWidth={6} />
        <rect x={1664} y={226} width={162} height={150} fill="#e8f0ea" stroke={INK} strokeWidth={5} />
        <path d="M 1745,190 V 700" stroke={INK} strokeWidth={5} />
        <rect x={1714} y={520} width={22} height={52} rx={8} fill="#c9c9c9" stroke={INK} strokeWidth={4} />
      </g>
      {/* steel cabinet + sink */}
      <g>
        <Box x={1280} y={470} w={300} h={230} fill="#aab4bb" r={6} />
        <path d="M 1430,470 V 700 M 1290,580 H 1570" stroke={INK} strokeWidth={4} />
        <rect x={1300} y={500} width={24} height={9} rx={4} fill={INK} /><rect x={1536} y={500} width={24} height={9} rx={4} fill={INK} />
        <rect x={1360} y={430} width={140} height={44} rx={8} fill="#c9d1d6" stroke={INK} strokeWidth={5} />
        <path d="M 1430,430 V 392 Q 1430,372 1460,372" stroke={INK} strokeWidth={7} fill="none" />
      </g>
    </g>
  );
};

export const MorgueMid: React.FC<RP> = ({ f }) => (
  <g>
    <g transform="translate(0,0)">
      {/* hanging arm with the burn mark */}
      <g>
        <rect x={622} y={770} width={40} height={106} rx={18} fill="#c99468" stroke={INK} strokeWidth={5} />
        <ellipse cx={642} cy={892} rx={26} ry={22} fill="#c99468" stroke={INK} strokeWidth={5} />
        <path d="M 628,846 q 8,-8 18,-2 q 8,8 -2,16 q -14,4 -16,-14 Z" fill="#b9525a" stroke={INK} strokeWidth={2} />
        <path d="M 624,800 h 36" stroke={INK} strokeWidth={3} opacity={0.4} />
      </g>
      {/* table */}
      <rect x={316} y={786} width={710} height={22} rx={5} fill="#b9c3ca" stroke={INK} strokeWidth={6} />
      <rect x={340} y={808} width={24} height={128} fill="#a3adb4" stroke={INK} strokeWidth={5} />
      <rect x={980} y={808} width={24} height={128} fill="#a3adb4" stroke={INK} strokeWidth={5} />
      <rect x={360} y={890} width={630} height={14} fill="#a3adb4" stroke={INK} strokeWidth={4} />
      <circle cx={352} cy={942} r={13} fill={INK} /><circle cx={992} cy={942} r={13} fill={INK} />
      {/* sheet covering the body */}
      <path d="M 326,792 L 326,768 Q 336,724 384,708 Q 438,694 476,712 Q 506,728 532,738 Q 650,720 770,736 Q 886,746 950,730 Q 1006,718 1018,752 L 1020,792 Z" fill="#f5f2ea" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M 326,792 L 326,812 L 360,828 L 400,812 L 450,832 L 520,814 L 600,830 L 668,812 L 760,834 L 860,816 L 950,832 L 1020,812 L 1020,792 Z" fill="#e8e4da" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d="M 410,760 Q 450,744 480,764 M 560,744 Q 700,730 860,752 M 700,790 Q 800,770 900,790" stroke={INK} strokeWidth={3} fill="none" opacity={0.35} />
      <path d="M 336,780 Q 350,730 392,716" stroke="#fff" strokeWidth={5} opacity={0.5} fill="none" strokeLinecap="round" />
      <ellipse cx={1210} cy={930} rx={0} ry={0} />
      {void f}
    </g>
  </g>
);

// ═════════════ upazila health complex ward ═════════════
export const HospitalBack: React.FC<RP> = ({ f, e }) => {
  const night = e.tod === "night";
  return (
    <g>
      <rect x={-400} y={-300} width={2720} height={1000} fill="#d4e6d8" />
      <rect x={-400} y={540} width={2720} height={160} fill="#84ab93" />
      <rect x={-400} y={530} width={2720} height={14} fill="#6e9380" stroke={INK} strokeWidth={4} />
      <rect x={-400} y={700} width={2720} height={700} fill="#b3bdb4" />
      <g stroke={INK} strokeOpacity={0.16} strokeWidth={3}>
        {[760, 840, 940, 1060, 1200].map((y) => <line key={y} x1={-400} x2={2320} y1={y} y2={y} />)}
        {Array.from({ length: 22 }).map((_, i) => <line key={i} x1={960 + (-1500 + i * 150) * 0.5} y1={700} x2={-1500 + i * 150} y2={1400} />)}
      </g>
      <line x1={-400} x2={2320} y1={700} y2={700} stroke={INK} strokeWidth={6} />
      {/* ceiling tube light */}
      <rect x={760} y={26} width={400} height={20} rx={8} fill="#f6fff0" stroke={INK} strokeWidth={5} opacity={night ? 0.85 : 1} />
      {/* signboard in Bangla */}
      <g>
        <rect x={560} y={70} width={520} height={86} rx={10} fill="#2f7f7a" stroke={INK} strokeWidth={6} />
        <text x={820} y={124} fontFamily={FONT} fontWeight={700} fontSize={40} fill="#fffaf0" textAnchor="middle">উপজেলা স্বাস্থ্য কমপ্লেক্স</text>
        <g transform="translate(1130,112)">
          <rect x={-34} y={-34} width={68} height={68} rx={8} fill="#fffaf0" stroke={INK} strokeWidth={5} />
          <path d="M -8,-24 H 8 V -8 H 24 V 8 H 8 V 24 H -8 V 8 H -24 V -8 H -8 Z" fill="#d9503f" />
        </g>
      </g>
      <Clock x={420} y={250} h={night ? 1 : 9} m={night ? 15 : 40} r={46} />
      <Window id="hw" x={1250} y={180} w={260} h={250} tod={e.tod} f={f} rain={night} bars />
      {/* door */}
      <g>
        <rect x={1620} y={230} width={210} height={472} fill="#8aa393" stroke={INK} strokeWidth={6} />
        <rect x={1646} y={262} width={158} height={150} fill={night ? "#f3e9b8" : "#e8f0ea"} stroke={INK} strokeWidth={5} />
        <path d="M 1725,230 V 700" stroke={INK} strokeWidth={5} />
      </g>
      {/* bed 2 (empty) in the back */}
      <g>
        <rect x={1020} y={466} width={20} height={250} fill="#e9eef0" stroke={INK} strokeWidth={5} />
        <path d="M 1040,640 L 1070,570 L 1500,570 L 1530,640 Z" fill="#e8eef0" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <ellipse cx={1150} cy={572} rx={70} ry={20} fill="#fffaf0" stroke={INK} strokeWidth={4} />
        <rect x={1040} y={640} width={490} height={18} fill="#d3dde0" stroke={INK} strokeWidth={5} />
        <rect x={1050} y={658} width={16} height={50} fill="#cfd8dc" stroke={INK} strokeWidth={4} /><rect x={1500} y={658} width={16} height={50} fill="#cfd8dc" stroke={INK} strokeWidth={4} />
      </g>
      {/* bed 1 (ma lies here) */}
      <g>
        <rect x={110} y={460} width={36} height={340} rx={6} fill="#e9eef0" stroke={INK} strokeWidth={6} />
        <path d="M 146,690 L 190,596 L 860,596 L 906,690 Z" fill="#dfe9ec" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <ellipse cx={372} cy={612} rx={96} ry={26} fill="#fffaf0" stroke={INK} strokeWidth={5} />
        <rect x={896} y={560} width={26} height={240} rx={6} fill="#e9eef0" stroke={INK} strokeWidth={6} />
      </g>
      {/* oxygen cylinder */}
      <g transform="translate(40,780)">
        <rect x={-30} y={-290} width={60} height={290} rx={26} fill="#3b7d62" stroke={INK} strokeWidth={6} />
        <rect x={-14} y={-326} width={28} height={40} fill="#c9c9c9" stroke={INK} strokeWidth={5} />
        <rect x={-32} y={-190} width={64} height={30} fill="#f3e9b8" stroke={INK} strokeWidth={4} />
      </g>
      {/* IV stand */}
      <g transform="translate(960,780)">
        <path d="M 0,0 V -440 M -50,0 H 50" stroke={INK} strokeWidth={8} strokeLinecap="round" />
        <path d="M -40,-440 H 40" stroke={INK} strokeWidth={7} />
        <path d="M 0,-430 V -400" stroke={INK} strokeWidth={4} />
        <path d="M -26,-400 Q 0,-412 26,-400 L 22,-300 Q 0,-286 -22,-300 Z" fill="#dff3ff" stroke={INK} strokeWidth={5} />
        <path d="M -22,-330 Q 0,-320 22,-330 L 22,-300 Q 0,-286 -22,-300 Z" fill="#9fd0e8" opacity={0.7} />
        <circle cx={0} cy={-270 + ((f * 1.2) % 24)} r={3.5} fill="#9fd0e8" />
      </g>
    </g>
  );
};
export const HospitalMid: React.FC<RP> = ({ e }) => {
  const maHere = e.who.includes("ma");
  return (
    <g>
      <rect x={136} y={688} width={780} height={24} rx={4} fill="#d6e0e3" stroke={INK} strokeWidth={5} />
      <rect x={146} y={712} width={18} height={96} fill="#cfd8dc" stroke={INK} strokeWidth={5} />
      <rect x={886} y={712} width={18} height={96} fill="#cfd8dc" stroke={INK} strokeWidth={5} />
      {maHere && (
        <g>
          {/* oxygen tube to the face + IV line to the arm */}
          <path d="M 40,466 Q 120,420 250,520 Q 330,584 392,636" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
          <path d="M 40,466 Q 120,420 250,520 Q 330,584 392,636" stroke="#9fd0e8" strokeWidth={2.5} fill="none" strokeLinecap="round" />
          <path d="M 960,500 Q 940,600 760,640" stroke="#9fd0e8" strokeWidth={3.5} fill="none" />
          <ellipse cx={392} cy={640} rx={22} ry={10} fill="#fffaf0" stroke={INK} strokeWidth={3} opacity={0.9} />
        </g>
      )}
    </g>
  );
};

// ═════════════ village courtyard ═════════════
export const CourtyardBack: React.FC<RP> = ({ f, e }) => {
  const tod = e.tod;
  const night = tod === "night";
  const flick = 1 + Math.sin(f / 5.5) * 0.04;
  return (
    <g>
      <Sky id="cy" tod={tod} h={700} />
      {night && (
        <g>
          <circle cx={1480} cy={150} r={64} fill="#fff7d6" stroke={INK} strokeWidth={4} />
          <circle cx={1500} cy={134} r={56} fill="#2a3862" opacity={0.0} />
          {Array.from({ length: 22 }).map((_, i) => <circle key={i} cx={random(`cs${i}`) * 2000 - 40} cy={random(`ct${i}`) * 300} r={2.3} fill="#fff7d6" />)}
        </g>
      )}
      {tod === "day" && <g opacity={0.9}><ellipse cx={420} cy={120} rx={130} ry={30} fill="#fff" /><ellipse cx={520} cy={100} rx={90} ry={24} fill="#fff" /><ellipse cx={1500} cy={170} rx={150} ry={32} fill="#fff" /></g>}
      {tod === "eve" && <circle cx={1000} cy={600} r={110} fill="#fff1c4" opacity={0.85} />}
      {/* far tree line */}
      <g fill={night ? "#0c1224" : tod === "eve" ? "#7a4a52" : "#6f9a5c"} stroke={INK} strokeWidth={4}>
        <path d="M -400,700 Q -200,560 0,640 Q 200,540 400,640 Q 600,560 800,650 Q 1000,540 1200,650 Q 1400,560 1600,640 Q 1800,540 2000,650 L 2320,700 Z" />
      </g>
      {/* ground */}
      <Ground id="cy" y={700} a={night ? "#3a3a3c" : tod === "eve" ? "#b9835a" : "#b08c5e"} b={night ? "#222" : tod === "eve" ? "#8a5f42" : "#8f6b45"} />
      <g fill="#5f8352" stroke={INK} strokeWidth={3}>
        {[80, 300, 520, 760, 1020, 1230, 1480, 1700, 1860].map((x, i) => <path key={i} d={`M ${x},${760 + (i * 41) % 200} l 6,-26 l 6,26 M ${x + 12},${760 + (i * 41) % 200} l 8,-34 l 6,34`} fill="none" stroke="#4a6b45" strokeWidth={5} strokeLinecap="round" />)}
      </g>
      {/* mango tree */}
      <g>
        <path d="M 150,720 Q 160,520 190,260 H 260 Q 250,520 290,720 Z" fill="#7a5436" stroke={INK} strokeWidth={6} />
        {[[150, 160, 150], [320, 190, 140], [220, 60, 160], [60, 230, 110], [400, 280, 100]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={i % 2 ? "#4a6b45" : "#5f8352"} stroke={INK} strokeWidth={5} />)}
        {[[120, 190], [330, 150], [240, 90], [200, 260]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y + Math.sin(f / 30 + i) * 2} rx={12} ry={17} fill="#e3a83b" stroke={INK} strokeWidth={3} />)}
      </g>
      {/* clothes line */}
      <g>
        <path d="M 250,330 Q 700,420 1250,390" stroke={INK} strokeWidth={4} fill="none" />
        {[[430, 380, "#d9503f"], [560, 396, "#fffaf0"], [700, 404, "#2f7f7a"]].map(([x, y, c], i) => (
          <g key={i} transform={`translate(${x},${y}) rotate(${Math.sin(f / 22 + i * 2) * 3},0,0)`}>
            <path d="M -26,0 H 26 L 30,100 H -30 Z" fill={c as string} stroke={INK} strokeWidth={4} />
          </g>
        ))}
      </g>
      {/* mud hut with tin/thatch roof */}
      <g>
        <rect x={1240} y={400} width={680} height={320} fill="#cfa77c" stroke={INK} strokeWidth={6} />
        <path d="M 1190,410 L 1560,230 L 1970,410 Z" fill="#8a6a3c" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <g stroke={INK} strokeWidth={3} opacity={0.35}>{Array.from({ length: 12 }).map((_, i) => <line key={i} x1={1250 + i * 55} y1={400 - i * 8} x2={1280 + i * 55} y2={410} />)}</g>
        <rect x={1500} y={470} width={150} height={250} fill="#1d1824" stroke={INK} strokeWidth={6} />
        <rect x={1700} y={470} width={120} height={120} fill={night ? "#ffd98a" : "#6b4a3a"} stroke={INK} strokeWidth={5} opacity={night ? 0.9 : 1} />
        <path d="M 1760,470 V 590 M 1700,530 H 1820" stroke={INK} strokeWidth={5} />
        <rect x={1220} y={690} width={720} height={30} fill="#a9825a" stroke={INK} strokeWidth={5} />
        {/* hanging lantern */}
        <path d="M 1575,410 V 440" stroke={INK} strokeWidth={4} />
        <path d="M 1560,440 H 1590 L 1596,500 H 1554 Z" fill="#ffd98a" stroke={INK} strokeWidth={4.5} />
        <circle cx={1575} cy={474} r={20 * flick} fill="#fff3c4" opacity={0.85} />
      </g>
      {/* bamboo fence + banana */}
      <Banana x={1180} y={740} s={0.9} f={f} />
      <Banana x={1930} y={760} s={1.0} f={f} col="#4a6b45" />
      {/* tube well */}
      <g transform="translate(1085,720)">
        <rect x={-34} y={-30} width={68} height={32} rx={6} fill="#9a9aa6" stroke={INK} strokeWidth={5} />
        <rect x={-10} y={-190} width={20} height={166} fill="#6b6b78" stroke={INK} strokeWidth={5} />
        <path d="M -10,-190 Q -80,-210 -96,-160 M -96,-160 l 20,-6" stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" />
        <path d="M 10,-150 H 70 L 62,-130 H 10 Z" fill="#6b6b78" stroke={INK} strokeWidth={5} />
        <ellipse cx={0} cy={4} rx={70} ry={12} fill="#7a8a96" stroke={INK} strokeWidth={4} opacity={0.7} />
      </g>
      {/* hens */}
      {!night && (
        <g>
          <Hen x={560} y={850} f={f} seed={1} />
          <Hen x={1320} y={880} f={f} seed={2} color="#e0b070" s={0.9} />
          <Hen x={900} y={990} f={f} seed={3} color="#a8553a" s={1.1} />
        </g>
      )}
      {e.fx?.includes("janaza") && (
        <g>
          <path d="M 780,810 L 1140,810 M 780,850 L 1140,850" stroke={INK} strokeWidth={12} strokeLinecap="round" />
          <path d="M 780,810 L 1140,810 M 780,850 L 1140,850" stroke="#b08a50" strokeWidth={6} strokeLinecap="round" />
          <path d="M 800,812 Q 800,748 860,744 H 1070 Q 1130,748 1130,812 Z" fill="#fffaf0" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d="M 880,744 V 812 M 1000,744 V 812" stroke={INK} strokeWidth={3} opacity={0.5} />
          <path d="M 980,716 q -10,-30 4,-56 q 12,-24 -2,-50" stroke="#fff" strokeWidth={4} opacity={0.5} fill="none" />
          <rect x={970} y={716} width={5} height={30} fill="#8a5a38" stroke={INK} strokeWidth={2} />
        </g>
      )}
    </g>
  );
};

// ═════════════ night road ═════════════
export const RoadBack: React.FC<RP> = ({ f }) => {
  const flick = 1 + Math.sin(f / 4.7) * 0.05 + (Math.sin(f / 1.7) > 0.96 ? -0.35 : 0);
  return (
    <g>
      <Sky id="rd" tod="night" h={700} />
      <g fill="#10172f" opacity={0.9}>
        <ellipse cx={300} cy={150} rx={340} ry={80} /><ellipse cx={900} cy={90} rx={420} ry={90} /><ellipse cx={1500} cy={170} rx={380} ry={84} /><ellipse cx={1950} cy={80} rx={300} ry={70} />
      </g>
      <g fill="#0a0f22" stroke={INK} strokeWidth={4}>
        <path d="M -400,700 Q -200,590 0,650 Q 200,570 400,650 Q 600,580 800,660 Q 1000,570 1200,650 Q 1400,590 1600,650 Q 1800,570 2000,660 L 2320,700 Z" />
      </g>
      {[200, 640, 1100, 1480, 1800].map((x, i) => <circle key={i} cx={x} cy={640 + (i % 2) * 8} r={4} fill="#ffd98a" opacity={0.8} />)}
      <rect x={-400} y={690} width={2720} height={110} fill="#1b2a2c" />
      <g stroke="#2c4a3a" strokeWidth={4} strokeLinecap="round" opacity={0.8}>
        {Array.from({ length: 60 }).map((_, i) => <path key={i} d={`M ${-380 + i * 46},${760 + (i % 4) * 8} l ${3 + (i % 3)},-30`} />)}
      </g>
      {/* road */}
      <rect x={-400} y={780} width={2720} height={400} fill="#3a3a4c" />
      <line x1={-400} x2={2320} y1={788} y2={788} stroke={INK} strokeWidth={6} />
      <line x1={-400} x2={2320} y1={800} y2={800} stroke="#d8d4c8" strokeWidth={5} opacity={0.5} />
      <g stroke="#e8dfb0" strokeWidth={9} strokeLinecap="round" opacity={0.7}>
        {Array.from({ length: 14 }).map((_, i) => <line key={i} x1={-300 + i * 200} x2={-220 + i * 200} y1={1000} y2={1000} />)}
      </g>
      {/* puddles */}
      {[[300, 880, 140], [820, 1020, 170], [1500, 900, 150], [1180, 960, 110]].map(([x, y, w], i) => (
        <g key={i}>
          <ellipse cx={x} cy={y} rx={w} ry={w * 0.12} fill="#56608a" opacity={0.55} />
          <ellipse cx={x} cy={y} rx={w * 0.7} ry={w * 0.06} fill="#fff" opacity={0.12} />
          {[0, 1].map((k) => { const t = ((f * 0.07 + i * 0.4 + k * 0.5) % 1); return <ellipse key={k} cx={x - w * 0.3 + k * w * 0.4} cy={y} rx={t * 26} ry={t * 5} fill="none" stroke="#cfe0ff" strokeWidth={2} opacity={1 - t} />; })}
        </g>
      ))}
      {/* utility poles + wires */}
      {[340, 1040, 1780].map((x, i) => (
        <g key={x}>
          <path d={`M ${x - 8},790 V 330 H ${x + 8} V 790 Z`} fill="#5b4a3c" stroke={INK} strokeWidth={5} />
          <path d={`M ${x - 80},350 H ${x + 80}`} stroke={INK} strokeWidth={9} strokeLinecap="round" />
          {i === 0 && (
            <g>
              <path d={`M ${x + 8},370 Q ${x + 60},340 ${x + 80},360`} stroke={INK} strokeWidth={6} fill="none" />
              <path d={`M ${x + 50},366 H ${x + 120} L ${x + 106},392 H ${x + 64} Z`} fill="#3b3a4c" stroke={INK} strokeWidth={5} />
              <circle cx={x + 85} cy={400} r={80 * flick} fill="#ffd98a" opacity={0.32} />
              <path d={`M ${x + 66},392 L ${x - 60},790 H ${x + 260} L ${x + 104},392 Z`} fill="#ffe9a0" opacity={0.09 * flick} />
            </g>
          )}
        </g>
      ))}
      <path d="M -400,360 Q -30,420 340,350 Q 700,430 1040,350 Q 1400,430 1780,350 Q 2050,410 2320,360" stroke={INK} strokeWidth={3} fill="none" opacity={0.8} />
      <path d="M -400,350 Q -30,410 340,340 Q 700,420 1040,340 Q 1400,420 1780,340 Q 2050,400 2320,350" stroke={INK} strokeWidth={3} fill="none" opacity={0.8} />
      <Banana x={120} y={800} s={0.8} f={f} col="#2c4a3a" />
      <Banana x={1500} y={800} s={0.7} f={f} col="#2c4a3a" />
    </g>
  );
};

/** truck, impact, wreck: all keyed to the narration (IMPACT_FRAME) */
export const RoadFx: React.FC<RP> = ({ f, e }) => {
  if (e.set !== "road") return null;
  const van = e.who.includes("ma") && e.who.includes("neighbor");
  const t0 = PF[114].s + 6;
  const IMP_X = 1330;
  const prog = (f - t0) / (IMPACT_FRAME - t0);
  const after = f - IMPACT_FRAME;
  const showTruck = f >= t0 && after < 90;
  const front = f < IMPACT_FRAME ? -480 + (IMP_X + 480) * Math.pow(Math.max(0, prog), 1.35) : IMP_X + (after > 0 ? Math.min(after, 60) * 18 + Math.max(0, after - 60) * 40 : 0);
  const wreck = f > IMPACT_FRAME;
  const flash = after >= 0 && after < 9 ? 1 - after / 9 : 0;
  const lit = showTruck && f < IMPACT_FRAME + 30;
  return (
    <g>
      {van && (
        <g>
          <path d="M 880,846 L 690,806" stroke={INK} strokeWidth={10} strokeLinecap="round" />
          <path d="M 880,846 L 690,806" stroke="#b08a50" strokeWidth={5} strokeLinecap="round" />
          <rect x={870} y={832} width={310} height={30} rx={5} fill="#a07a52" stroke={INK} strokeWidth={6} />
          <rect x={880} y={862} width={290} height={14} fill="#7a5a3c" stroke={INK} strokeWidth={4} />
          {[930, 1120].map((x) => (
            <g key={x} transform={`translate(${x},${900 + Math.sin(f / 3 + x) * 1.5})`}>
              <circle r={40} fill="#1c1c24" stroke={INK} strokeWidth={6} />
              <circle r={16} fill="#8a8a96" stroke={INK} strokeWidth={4} />
              {[0, 1, 2].map((k) => <line key={k} x1={0} y1={0} x2={Math.cos(f / 5 + k * 1.05) * 36} y2={Math.sin(f / 5 + k * 1.05) * 36} stroke="#8a8a96" strokeWidth={3} />)}
            </g>
          ))}
        </g>
      )}
      {showTruck && (
        <g transform={`translate(${front},0)`}>
          {/* headlight beam */}
          <path d="M 0,850 L 900,780 L 900,1000 Z" fill="#fff2b8" opacity={lit ? 0.16 : 0.08} />
          {/* truck, side view, cab at the right */}
          <g transform="translate(0,905)">
            <ellipse cx={-280} cy={4} rx={340} ry={16} fill="rgba(0,0,0,0.3)" />
            <rect x={-620} y={-250} width={420} height={190} fill="#7d5a3c" stroke={INK} strokeWidth={6} />
            <path d="M -620,-180 H -200 M -620,-120 H -200" stroke={INK} strokeWidth={3} opacity={0.5} />
            <path d="M -200,-60 V -230 H -60 L -14,-150 V -60 Z" fill="#d9503f" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            <path d="M -176,-214 H -78 L -44,-156 H -176 Z" fill="#cfe9f5" stroke={INK} strokeWidth={4} />
            <rect x={-640} y={-62} width={640} height={26} fill="#2b2f3e" stroke={INK} strokeWidth={5} />
            <circle cx={-12} cy={-84} r={14} fill="#fff7c4" stroke={INK} strokeWidth={4} />
            <circle cx={-12} cy={-84} r={44} fill="#fff7c4" opacity={lit ? 0.5 : 0.2} />
            {[-110, -420, -520].map((x, i) => (
              <g key={i} transform={`translate(${x},-36)`}>
                <circle r={54} fill="#1c1c24" stroke={INK} strokeWidth={6} />
                <circle r={22} fill="#8a8a96" stroke={INK} strokeWidth={4} />
                {[0, 1, 2, 3].map((k) => <line key={k} x1={0} y1={0} x2={Math.cos(f / 2 + k * 1.57) * 44} y2={Math.sin(f / 2 + k * 1.57) * 44} stroke={INK} strokeWidth={4} opacity={0.5} />)}
              </g>
            ))}
          </g>
        </g>
      )}
      {wreck && (
        <g transform="translate(1330,912)">
          <ellipse cx={0} cy={6} rx={170} ry={14} fill="rgba(0,0,0,0.3)" />
          <g transform="rotate(-8)">
            <g transform="translate(-92,-34) rotate(18)"><circle r={60} fill="none" stroke={INK} strokeWidth={9} /><circle r={60} fill="none" stroke="#6a6a78" strokeWidth={4} />{[0, 1, 2, 3, 4, 5].map((k) => <line key={k} x1={0} y1={0} x2={Math.cos(f / 2.2 + k * 1.05) * 56} y2={Math.sin(f / 2.2 + k * 1.05) * 56} stroke={INK} strokeWidth={2} opacity={0.6} />)}</g>
            <g transform="translate(96,-52) rotate(-30) scale(1,0.8)"><circle r={60} fill="none" stroke={INK} strokeWidth={9} /><circle r={60} fill="none" stroke="#6a6a78" strokeWidth={4} /></g>
            <path d="M -92,-34 L 0,-96 L 70,-72 L 96,-52 M 0,-96 L -30,-30" stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M -92,-34 L 0,-96 L 70,-72" stroke="#c9553f" strokeWidth={4} fill="none" />
          </g>
          <g transform="translate(-230,20)"><rect x={-26} y={-18} width={52} height={36} rx={9} fill="#8a6a3c" stroke={INK} strokeWidth={4} /><path d="M -26,0 H 26" stroke={INK} strokeWidth={3} opacity={0.5} /></g>
          <g transform="translate(210,14) rotate(12)"><path d="M -22,0 Q -22,-12 -4,-10 L 18,-4 Q 24,2 14,6 H -18 Z" fill="#a8553a" stroke={INK} strokeWidth={4} /></g>
        </g>
      )}
      {flash > 0 && (
        <g transform={`translate(${IMP_X - 20},840)`} opacity={flash}>
          {Array.from({ length: 12 }).map((_, i) => <path key={i} d="M 0,0 L 12,-90 L -12,-90 Z" fill="#fff4b0" stroke={INK} strokeWidth={4} transform={`rotate(${i * 30}) scale(${1 + (1 - flash) * 1.5})`} />)}
          <circle r={70 * (1 + (1 - flash))} fill="#fff" opacity={0.8} />
        </g>
      )}
    </g>
  );
};

// ═════════════ graveyard ═════════════
export const GraveBack: React.FC<RP> = ({ f, e }) => (
  <g>
    <Sky id="gv" tod={e.tod === "night" ? "night" : "dawn"} h={700} />
    <g fill="#fff" opacity={0.35}><ellipse cx={400} cy={160} rx={260} ry={40} /><ellipse cx={1300} cy={100} rx={320} ry={44} /><ellipse cx={1800} cy={220} rx={220} ry={34} /></g>
    {[-100, 260, 640, 1000, 1360, 1700, 2000].map((x, i) => <Banana key={i} x={x} y={690 + (i % 2) * 12} s={0.8 + (i % 3) * 0.12} f={f} col={i % 2 ? "#5f8352" : "#4a6b45"} />)}
    <g stroke={INK} strokeWidth={5} fill="#6b8d5a">
      {[120, 520, 880, 1250, 1600, 1950].map((x, i) => <path key={i} d={`M ${x},700 q -30,-220 -60,-330 M ${x},700 q 10,-250 20,-380 M ${x},700 q 40,-200 90,-300`} fill="none" stroke="#4a6b45" strokeWidth={9} strokeLinecap="round" />)}
    </g>
    <Ground id="gv" y={700} a="#9b9a62" b="#76704a" />
    <g fill="#5f8352">{Array.from({ length: 40 }).map((_, i) => <path key={i} d={`M ${-380 + i * 70},${730 + (i * 53) % 300} l 5,-22 l 5,22`} fill="none" stroke="#4a6b45" strokeWidth={4} strokeLinecap="round" />)}</g>
    {/* old graves in the distance */}
    {[260, 480, 1500, 1680].map((x, i) => (
      <g key={i}>
        <ellipse cx={x} cy={740} rx={70} ry={20} fill="#8a6a48" stroke={INK} strokeWidth={4} />
        <path d={`M ${x - 20},740 V 690 M ${x + 20},740 V 692`} stroke={INK} strokeWidth={5} />
      </g>
    ))}
    {/* the open grave */}
    <g>
      <path d="M 610,770 L 700,730 H 880 L 940,770 L 910,830 H 650 Z" fill="#2e2018" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M 640,780 L 700,748 H 870" stroke="#5a3d2a" strokeWidth={5} fill="none" />
      <path d="M 930,790 Q 1000,690 1090,740 Q 1130,770 1120,810 H 940 Z" fill="#9a6a44" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M 960,770 q 40,-30 80,-8 M 1000,796 q 40,-20 80,0" stroke={INK} strokeWidth={3} fill="none" opacity={0.4} />
      <rect x={560} y={820} width={150} height={14} fill="#b08a50" stroke={INK} strokeWidth={4} />
      <path d="M 1130,800 L 1170,700" stroke={INK} strokeWidth={9} strokeLinecap="round" /><path d="M 1170,700 l 20,-14 l 8,18 z" fill="#9a9aa6" stroke={INK} strokeWidth={4} />
    </g>
    {/* big tree on the right (ma stands under it) */}
    <g>
      <path d="M 1640,780 Q 1660,500 1680,300 H 1790 Q 1790,500 1830,780 Z" fill="#6b4a32" stroke={INK} strokeWidth={6} />
      {[[1600, 220, 190], [1860, 250, 170], [1730, 90, 190], [1960, 160, 120]].map(([x, y, r], i) => <circle key={i} cx={x + Math.sin(f / 60 + i) * 3} cy={y} r={r} fill={i % 2 ? "#4a6b45" : "#5f8352"} stroke={INK} strokeWidth={5} />)}
    </g>
  </g>
);

export const OTHER_C = C;
export { Leaf, Rain, Window };
