#!/usr/bin/env python3
"""Final audio: narration (full level) + SFX one-shots + looped ambience beds, all kept LOW under the voice.
Input : assets/narration.mp3, assets/sfx/*.wav, build/timeline.json (tools/export_timeline.ts)
Output: build/audio.wav  (44.1 kHz stereo)"""
import json, os, subprocess, sys, wave
import numpy as np

SR = 44100
SFX_MASTER = 0.30   # one-shots: roughly -16 dB under the narration
BED_MASTER = 0.16   # ambience: roughly -24 dB
LATE = {"thunder": 0.35}  # sound arrives a bit after the lightning flash

tl = json.load(open("build/timeline.json"))
N = int((tl["duration"] + 1) * SR)
master = np.zeros(N, dtype=np.float32)

# narration
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", "assets/narration.mp3", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
nar = np.frombuffer(raw, dtype=np.float32)
i0 = int(tl["narrationAt"] * SR)
n = min(len(nar), N - i0)
master[i0:i0 + n] += nar[:n]
print("narration", len(nar) / SR, "s, peak", float(np.abs(nar).max()))

_cache = {}
def load(name):
    if name in _cache: return _cache[name]
    p = f"assets/sfx/{name}.wav"
    if not os.path.exists(p):
        print("MISSING sfx", name); _cache[name] = None; return None
    w = wave.open(p); d = np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").astype(np.float32) / 32768
    if w.getnchannels() == 2: d = d.reshape(-1, 2).mean(1)
    assert w.getframerate() == SR, (name, w.getframerate())
    _cache[name] = d
    return d

# one-shots
cnt = 0
for s in tl["shots"]:
    d = load(s["name"])
    if d is None: continue
    t = s["t"] + LATE.get(s["name"], 0)
    a = max(0, int(t * SR))
    if a >= N: continue
    seg = d[: N - a].copy()
    fade = min(len(seg), int(0.05 * SR))
    if fade > 0 and len(seg) == len(d): seg[-fade:] *= np.linspace(1, 0, fade)
    if t < 0:  # cue begins before the video starts
        seg = seg[int(-t * SR):]; a = 0
    master[a:a + len(seg)] += seg * s["vol"] * SFX_MASTER
    cnt += 1
print("one-shots:", cnt)

# ambience beds: one smooth volume envelope per sound, looped file
names = sorted({b["name"] for b in tl["beds"]})
RES = 100  # envelope samples / s
for name in names:
    d = load(name)
    if d is None: continue
    env = np.zeros(int((tl["duration"] + 2) * RES), dtype=np.float32)
    for b in tl["beds"]:
        if b["name"] != name: continue
        env[int(b["t0"] * RES): int(b["t1"] * RES)] = np.maximum(env[int(b["t0"] * RES): int(b["t1"] * RES)], b["vol"])
    k = int(0.9 * RES)  # 0.9 s cross-fades between shots
    ker = np.ones(k, dtype=np.float32) / k
    env = np.convolve(env, ker, mode="same")
    env_full = np.interp(np.arange(N) / SR, np.arange(len(env)) / RES, env).astype(np.float32)
    active = np.nonzero(env_full > 0.002)[0]
    if len(active) == 0: continue
    a, b = active[0], active[-1] + 1
    reps = int(np.ceil((b - a) / len(d))) + 1
    loop = np.tile(d, reps)[: b - a]
    master[a:b] += loop * env_full[a:b] * BED_MASTER
    print("bed", name, round(a / SR), "→", round(b / SR), "s")

# gentle fade in/out, soft limiter
master[: SR // 2] *= np.linspace(0, 1, SR // 2)
master[-2 * SR:] *= np.linspace(1, 0, 2 * SR)
peak = float(np.abs(master).max())
print("peak before limiter", peak)
master = np.tanh(master * 0.95) / np.tanh(0.95) if peak > 0.95 else master
st = np.stack([master, master], 1)
os.makedirs("build", exist_ok=True)
with wave.open("build/audio.wav", "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(st, -1, 1) * 32767).astype("<i2").tobytes())
print("audio.wav written", len(master) / SR, "s")
