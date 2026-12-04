import React from "react";
import { Easing, interpolate, spring } from "remotion";
import { noise2D } from "@remotion/noise";
import { headTopPos } from "./actors";
import { LINES, bubbleBox, entryAt } from "./director";
import { CHAR_COLOR, CHAR_NAME, Pt } from "./story";
import { C, FPS, H, W } from "./theme";
import { FONT } from "./fonts";

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/**
 * Speech bubbles replace subtitles. The tail always points at the speaker's head (projected through the live camera).
 * When the speaker is on the phone (not on screen) the bubble is dashed and sits above the listener.
 */
export const Bubbles: React.FC<{ frame: number; project: (p: Pt) => Pt }> = ({ frame: f, project }) => {
  const e = entryAt(f);
  return (
    <>
      {LINES.map((line, i) => {
        if (!line.dialog || line.msg || !line.spk) return null;
        const appear = line.start - 3;
        const vanish = line.end + 12;
        if (f < appear || f > vanish) return null;
        if (line.start < e.from - 10 || line.start > e.to) return null;

        const onScreen = !!e.place[line.spk];
        const { w, h } = bubbleBox(line.text);
        const anchorId = onScreen ? line.spk : e.who[0];
        const head = project(headTopPos(anchorId, f, e));
        const half = w / 2;
        const cx = clamp(head.x, 36 + half, W - 36 - half);
        const bottom = clamp(head.y - 30, h + 100, H - 40);
        const tailBase = clamp(head.x - (cx - half), 56, w - 56);
        const off = clamp(head.x - (cx - half) - tailBase, -70, 70);

        const pop = spring({ frame: f - appear, fps: FPS, config: { damping: 11, stiffness: 190, mass: 0.6 } });
        const out = interpolate(f, [line.end + 2, vanish], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.quad) });
        const scale = (0.45 + pop * 0.55) * (0.92 + out * 0.08);
        const wob = noise2D("bub" + i, f / 22, 0) * 0.9;

        const words = line.text.split(" ");
        const prog = interpolate(f, [line.start, line.start + (line.end - line.start) * 0.78], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const shown = Math.ceil(prog * words.length);
        const col = CHAR_COLOR[line.spk];
        const last = i === LINES.length - 1;

        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: cx - half,
              bottom: H - bottom,
              width: w,
              opacity: out,
              transform: `rotate(${wob}deg) scale(${scale})`,
              transformOrigin: `${tailBase}px 100%`,
            }}
          >
            <div
              style={{
                position: "relative",
                background: C.paper,
                border: `5px ${onScreen ? "solid" : "dashed"} ${C.ink}`,
                borderRadius: 38,
                padding: "16px 34px 18px",
                boxShadow: `7px 8px 0 ${C.ink}`,
                fontFamily: FONT,
                fontWeight: 600,
                fontSize: last ? 54 : 46,
                lineHeight: "64px",
                color: C.ink,
              }}
            >
              <div
                style={{
                  position: "absolute", top: -26, left: 26, background: col, color: "#fff", border: `4px solid ${C.ink}`, borderRadius: 22,
                  padding: "0 18px", fontSize: 28, lineHeight: "40px", fontWeight: 700, display: "flex", alignItems: "center", gap: 8, whiteSpace: "nowrap",
                }}
              >
                {!onScreen && (
                  <svg width={20} height={20} viewBox="0 0 24 24"><path d="M6 2h5l2 6-3 2c1 3 3 5 6 6l2-3 6 2v5c0 1-1 2-2 2C10 22 2 14 2 4c0-1 1-2 2-2z" fill="#fff" stroke={C.ink} strokeWidth={1.5} /></svg>
                )}
                {CHAR_NAME[line.spk]}{!onScreen ? " (ফোনে)" : ""}
              </div>
              {words.map((wd, k) => (
                <span key={k} style={{ visibility: k < shown ? "visible" : "hidden" }}>{wd}{k < words.length - 1 ? " " : ""}</span>
              ))}
              {onScreen && (
                <svg width={90} height={46} viewBox="0 0 90 46" style={{ position: "absolute", left: tailBase - 45 + off * 0.0, bottom: -43, overflow: "visible" }}>
                  <path d={`M 14,0 L ${45 + off},44 L 76,0`} fill={C.paper} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
                  <path d="M 9,-2 H 81" stroke={C.paper} strokeWidth={8} />
                </svg>
              )}
            </div>
          </div>
        );
      })}
    </>
  );
};
