import React from "react";
import { Entry } from "./director";
import { SETS } from "./story";
import { Foreground } from "./RoomKit";
import { BedroomBack, BedroomMid, FlatBack, FlatMid, OfficeBack, OfficeMid, VillageBack, VillageMid } from "./RoomsIndoor";
import { CourtyardBack, GraveBack, HospitalBack, HospitalMid, MorgueBack, MorgueMid, RoadBack, RoadFx } from "./RoomsOther";

type RP = { f: number; e: Entry };

export const BackLayer: React.FC<RP> = ({ f, e }) => {
  switch (SETS[e.set].bg) {
    case "village": return <VillageBack f={f} e={e} />;
    case "flat": return <FlatBack f={f} e={e} />;
    case "office": return <OfficeBack f={f} e={e} />;
    case "bedroom": return <BedroomBack f={f} e={e} />;
    case "morgue": return <MorgueBack f={f} e={e} />;
    case "hospital": return <HospitalBack f={f} e={e} />;
    case "courtyard": return <CourtyardBack f={f} e={e} />;
    case "road": return <RoadBack f={f} e={e} />;
    case "grave": return <GraveBack f={f} e={e} />;
  }
};

/** furniture that stands IN FRONT of the characters (sofa front, desk, table …) */
export const MidLayer: React.FC<RP> = ({ f, e }) => {
  switch (SETS[e.set].bg) {
    case "village": return <VillageMid f={f} e={e} />;
    case "flat": return <FlatMid f={f} e={e} />;
    case "office": return <OfficeMid f={f} e={e} />;
    case "bedroom": return <BedroomMid f={f} e={e} />;
    case "morgue": return <MorgueMid f={f} e={e} />;
    case "hospital": return <HospitalMid f={f} e={e} />;
    case "road": return <RoadFx f={f} e={e} />;
    default: return null;
  }
};

export const FrontLayer: React.FC<RP> = ({ f, e }) => {
  const bg = SETS[e.set].bg;
  const kind = bg === "courtyard" || bg === "grave" ? "leaves" : bg === "village" || bg === "flat" || bg === "bedroom" ? "pot" : "none";
  return <Foreground kind={kind} f={f} />;
};

export type Glow = { x: number; y: number; r: number; a: number; c?: string };
/** warm practical lights (lantern, lamp, tube light) */
export const glows = (e: Entry, f: number): Glow[] => {
  const bg = SETS[e.set].bg;
  const fl = 1 + Math.sin(f / 5.5) * 0.04 + Math.sin(f / 2.3) * 0.02;
  const night = e.tod === "night";
  const eve = e.tod === "eve";
  switch (bg) {
    case "village": return night || eve ? [{ x: 990, y: 320, r: 760 * fl, a: night ? 0.62 : 0.4 }, { x: 1680, y: 404, r: 360, a: 0.3 }] : [];
    case "courtyard": return night ? [{ x: 1575, y: 474, r: 720 * fl, a: 0.5 }] : eve ? [{ x: 1000, y: 600, r: 900, a: 0.3 }] : [];
    case "flat": return night ? [{ x: 960, y: 120, r: 1000, a: 0.38, c: "#fff0c8" }, { x: 1650, y: 560, r: 420, a: 0.3, c: "#8fd0ff" }] : [];
    case "office": return night ? [{ x: 1560, y: 700, r: 640, a: 0.55 }, { x: 960, y: 20, r: 900, a: 0.25, c: "#fff0c8" }] : [];
    case "bedroom": return e.tod === "night" || e.tod === "dawn" ? [{ x: 1290, y: 650, r: 620 * fl, a: night ? 0.5 : 0.22 }] : [];
    case "hospital": return night ? [{ x: 960, y: 40, r: 1000, a: 0.26, c: "#f6fff0" }] : [];
    case "road": return [{ x: 425, y: 400, r: 640 * fl, a: 0.4 }];
    default: return [];
  }
};
