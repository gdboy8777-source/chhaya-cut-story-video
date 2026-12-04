import React, { useEffect, useMemo, useState } from "react";
import { Player } from "@remotion/player";
import { AbsoluteFill, Audio, Sequence } from "remotion";
import { Episode } from "./remotion/Episode";
import { DURATION, ENTRY_LIST, INS_WINS, LEAD, LINES, PF } from "./remotion/director";
import { CHAR_NAME, SETS, SFX } from "./remotion/story";
import { FPS, H, W } from "./remotion/theme";

const REPO = "gdboy8777-source/chhaya-cut-story-video";
const AUDIO = `https://raw.githubusercontent.com/${REPO}/main/assets/narration.mp3`;

const Preview: React.FC = () => (
  <AbsoluteFill>
    <Episode />
    <Sequence from={LEAD}>
      <Audio src={AUDIO} />
    </Sequence>
  </AbsoluteFill>
);

const mmss = (f: number) => {
  const s = Math.round(f / FPS);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};
const BG_NAME: Record<string, string> = {
  morgue: "লাশ শনাক্তকরণ কক্ষ", village: "গ্রামের মাটির ঘর", courtyard: "বাড়ির উঠান", flat: "শহরের ফ্ল্যাট (বসার ঘর)", office: "শহরের অফিস",
  hospital: "উপজেলা স্বাস্থ্য কমপ্লেক্স", road: "রাতের বৃষ্টিভেজা রাস্তা", grave: "কবরস্থান", bedroom: "শহরের শোবার ঘর",
};
const TOD: Record<string, string> = { day: "দিন", eve: "বিকাল/সন্ধ্যা", night: "রাত", dawn: "ভোর" };

type Run = { id: number; status: string; conclusion: string | null; name: string; html_url: string; created_at: string };

export default function App() {
  const [runs, setRuns] = useState<Run[]>([]);
  const [release, setRelease] = useState<{ html_url: string; assets: { browser_download_url: string; name: string; size: number }[] } | null>(null);
  const [open, setOpen] = useState<number | null>(null);

  useEffect(() => {
    const load = () => {
      fetch(`https://api.github.com/repos/${REPO}/actions/runs?per_page=6`).then((r) => r.json()).then((d) => setRuns(d.workflow_runs ?? [])).catch(() => {});
      fetch(`https://api.github.com/repos/${REPO}/releases/latest`).then((r) => (r.ok ? r.json() : null)).then((d) => setRelease(d)).catch(() => {});
    };
    load();
    const t = setInterval(load, 30000);
    return () => clearInterval(t);
  }, []);

  const rows = useMemo(
    () =>
      ENTRY_LIST.map((e) => {
        const set = SETS[e.set];
        const sfx = SFX.filter(([p]) => p >= e.p && p < e.pEnd).map((s) => s[2]);
        const ins = INS_WINS.filter((w) => w.p0 >= e.p && w.p0 < e.pEnd).map((w) => w.kind);
        const dialog = LINES.filter((l) => l.i >= e.p && l.i < e.pEnd && l.dialog).length;
        return { e, set, sfx: [...new Set(sfx)], ins, dialog, text: LINES[e.p].text };
      }),
    [],
  );

  return (
    <div className="min-h-screen bg-[#1b1224] text-[#fffaf0]" style={{ fontFamily: "'Hind Siliguri', system-ui, sans-serif" }}>
      <header className="mx-auto max-w-6xl px-5 pt-8 pb-4">
        <p className="text-sm tracking-widest text-[#ffc97a]">ছায়া-কাট (CHHAYA-CUT) · REMOTION · GITHUB ACTIONS RENDER</p>
        <h1 className="mt-1 text-3xl font-bold md:text-5xl">“ভয় পাইস না ভাই, আমি আসতাছি।”</h1>
        <p className="mt-2 max-w-3xl text-[#e8dccb]">
          আপনার দেওয়া নারেশন অডিও ({Math.round(PF[PF.length - 1].e / FPS)} সেকেন্ড) ট্রান্সক্রাইব করে প্রতিটি অনুচ্ছেদ অডিওর সাথে ফ্রেম-টু-ফ্রেম সিঙ্ক করা হয়েছে। আপনার Best-Style zip-এর আর্ট রুলস (aubergine ink, line-boil, toon shading, speech bubble, handheld camera) অক্ষরে অক্ষরে মানা হয়েছে; ক্যারেক্টার ও লোকেশন নতুন।
        </p>
        <div className="mt-4 flex flex-wrap gap-3 text-sm">
          <a className="rounded-full bg-[#ffc97a] px-4 py-2 font-semibold text-[#2b1d33]" href={`https://github.com/${REPO}`} target="_blank" rel="noreferrer">GitHub Repo (public)</a>
          <a className="rounded-full border border-[#ffc97a] px-4 py-2" href={`https://github.com/${REPO}/actions`} target="_blank" rel="noreferrer">Actions / Render</a>
          <a className="rounded-full border border-[#ffc97a] px-4 py-2" href={`https://github.com/${REPO}/releases`} target="_blank" rel="noreferrer">Releases (final MP4)</a>
          <a className="rounded-full border border-[#ffc97a] px-4 py-2" href={`https://github.com/${REPO}/blob/main/STORYBOARD.md`} target="_blank" rel="noreferrer">STORYBOARD.md</a>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-5">
        <div className="overflow-hidden rounded-2xl border-4 border-[#2b1d33] shadow-[8px_10px_0_#000]">
          <Player component={Preview} durationInFrames={DURATION} compositionWidth={W} compositionHeight={H} fps={FPS} controls style={{ width: "100%", aspectRatio: "16/9" }} acknowledgeRemotionLicense />
        </div>
        <p className="mt-2 text-xs text-[#b9a9c9]">লাইভ প্রিভিউ (ব্রাউজারে কোড থেকেই রেন্ডার হচ্ছে, নারেশন সহ)। SFX মিক্সসহ ফাইনাল ভিডিও GitHub Actions রেন্ডার শেষে Releases-এ আসবে।</p>
      </section>

      <section className="mx-auto mt-8 grid max-w-6xl gap-4 px-5 md:grid-cols-2">
        <div className="rounded-2xl bg-[#2a1d36] p-5">
          <h2 className="mb-3 text-xl font-bold text-[#ffc97a]">রেন্ডার স্ট্যাটাস (লাইভ)</h2>
          {release ? (
            <div className="mb-3 rounded-xl bg-[#2f7f7a] p-3">
              ✅ ফাইনাল ভিডিও তৈরি!{" "}
              {release.assets.map((a) => (
                <a key={a.name} className="underline" href={a.browser_download_url}>{a.name} ({Math.round(a.size / 1e6)} MB)</a>
              ))}
            </div>
          ) : (
            <p className="mb-3 text-sm text-[#e8dccb]">ফাইনাল MP4 এখনো Release-এ আসেনি।</p>
          )}
          <ul className="space-y-2 text-sm">
            {runs.map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-3 rounded-lg bg-[#1b1224] px-3 py-2">
                <a href={r.html_url} target="_blank" rel="noreferrer" className="underline">{r.name}</a>
                <span className={r.conclusion === "success" ? "text-[#9be3a8]" : r.conclusion === "failure" ? "text-[#ff9a8a]" : "text-[#ffc97a]"}>{r.conclusion ?? r.status}</span>
              </li>
            ))}
            {!runs.length && <li className="text-[#b9a9c9]">কোনো রান পাওয়া যায়নি…</li>}
          </ul>
        </div>
        <div className="rounded-2xl bg-[#2a1d36] p-5 text-sm leading-6 text-[#e8dccb]">
          <h2 className="mb-2 text-xl font-bold text-[#ffc97a]">ফলো করা স্টাইল-রুলস (সংক্ষেপে)</h2>
          <ul className="list-disc space-y-1 pl-5">
            <li>১৯২০×১০৮০, ৩০fps; সবকিছু SVG/React → ডিটারমিনিস্টিক (random নয়, seed-ভিত্তিক)।</li>
            <li>ফ্ল্যাট ম্যাট রং + একটাই আউটলাইন #2B1D33; line-boil (feTurbulence, প্রতি ৩ ফ্রেমে seed বদল)।</li>
            <li>বড় গোল মাথা, ছোট হাত-পা, সবার গালে blush; বাংলাদেশি গ্রামীণ পোশাক + প্রতি ক্যারেক্টারের আলাদা সিগনেচার প্রপ।</li>
            <li>সাবটাইটেল নয় — সংলাপ স্পিচ-বাবলে; বাবলের টেইল সবসময় বক্তার মাথায় (লাইভ ক্যামেরা প্রজেকশন)।</li>
            <li>চোখের যোগাযোগ, থিংকিং-গ্লান্স, ব্লিঙ্ক, ৮ ইমোশন, শ্বাস, অঙ্গভঙ্গি; ঠোঁট নড়ে <b>আসল অডিও লাউডনেস</b> অনুযায়ী।</li>
            <li>ক্যামেরা: ওয়াইড → পুশ-ইন → টু-শট; বক্তার আগেই ক্যামেরা সরে; হ্যান্ডহেল্ড noise লেয়ার; ফোরগ্রাউন্ড parallax।</li>
            <li>ফিনিশ: warm vignette (multiply) + হালকা film grain।</li>
            <li>SFX (মুরগি, মোরগ, বৃষ্টি, বজ্র, ফোন, ট্রাক, ঝিঁঝিঁ…) নারেশনের তুলনায় ~−১৬ dB, অ্যাম্বিয়েন্স ~−২৪ dB।</li>
          </ul>
        </div>
      </section>

      <section className="mx-auto mt-8 max-w-6xl px-5 pb-16">
        <h2 className="mb-1 text-2xl font-bold text-[#ffc97a]">স্টোরিবোর্ড ({rows.length}টি শট · {mmss(DURATION)} মিনিট)</h2>
        <p className="mb-4 text-sm text-[#b9a9c9]">প্রতিটি সারিতে সময়, লোকেশন, ক্যারেক্টার, ক্যামেরা, ক্লোজ-আপ ইনসার্ট ও SFX। ক্লিক করলে বিস্তারিত।</p>
        <div className="space-y-2">
          {rows.map(({ e, set, sfx, ins, dialog, text }) => (
            <div key={e.k} className="rounded-xl bg-[#2a1d36]">
              <button className="flex w-full items-start gap-3 px-4 py-3 text-left" onClick={() => setOpen(open === e.k ? null : e.k)}>
                <span className="mt-0.5 w-10 shrink-0 rounded-md bg-[#ffc97a] px-1 text-center text-sm font-bold text-[#2b1d33]">{e.k + 1}</span>
                <span className="w-24 shrink-0 text-sm text-[#ffc97a]">{mmss(e.from)}–{mmss(e.to)}</span>
                <span className="flex-1">
                  <span className="block font-semibold">{BG_NAME[set.bg]} · {TOD[e.tod]}</span>
                  <span className="block text-sm text-[#d7c9e6]">{e.who.map((w) => CHAR_NAME[w]).join(", ")} · {dialog} সংলাপ</span>
                </span>
                <span className="hidden max-w-xs truncate text-sm text-[#b9a9c9] md:block">{text}</span>
              </button>
              {open === e.k && (
                <div className="grid gap-2 border-t border-[#3a2a48] px-4 py-3 text-sm text-[#e8dccb] md:grid-cols-3">
                  <div><b className="text-[#ffc97a]">অনুচ্ছেদ</b><br />{e.p}–{e.pEnd - 1} · ফ্রেম {e.from}–{e.to}</div>
                  <div><b className="text-[#ffc97a]">ক্যামেরা</b><br />{e.cams.length} কী · শুরু z={e.cams[0].z.toFixed(2)}{e.cam ? " (কাস্টম)" : ""} · হ্যান্ডহেল্ড চালু{e.dip ? ` · ডিপ-কাট ${e.dip}f` : " · হার্ড কাট"}</div>
                  <div><b className="text-[#ffc97a]">অ্যাম্বিয়েন্স</b><br />{e.amb.map((a) => a[0]).join(", ") || "—"}</div>
                  <div><b className="text-[#ffc97a]">SFX</b><br />{sfx.join(", ") || "—"}</div>
                  <div><b className="text-[#ffc97a]">ক্লোজ-আপ ইনসার্ট</b><br />{ins.join(", ") || "—"}</div>
                  <div><b className="text-[#ffc97a]">প্রথম লাইন</b><br />{text}</div>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
