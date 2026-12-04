#!/usr/bin/env python3
"""Procedural sound effects (numpy only). Output: assets/sfx/<name>.wav  (44.1 kHz, mono, 16 bit)
Everything is deterministic (fixed seed) so the render is reproducible."""
import os, sys, wave
import numpy as np

SR = 44100
rng = np.random.default_rng(7)
OUT = os.path.join(os.path.dirname(__file__), "..", "assets", "sfx")
os.makedirs(OUT, exist_ok=True)


def save(name, x, peak=0.9):
    x = np.asarray(x, dtype=np.float64)
    m = np.max(np.abs(x)) + 1e-9
    x = x / m * peak
    with wave.open(os.path.join(OUT, name + ".wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype("<i2").tobytes())
    print("synth", name, round(len(x) / SR, 2), "s")


def t_(d): return np.arange(int(d * SR)) / SR
def noise(d): return rng.standard_normal(int(d * SR))


def bandpass(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X[(f < lo) | (f > hi)] = 0
    return np.fft.irfft(X, len(x))


def env_exp(d, tau, attack=0.003):
    t = t_(d); e = np.exp(-t / tau)
    a = np.minimum(1, t / attack)
    return e * a


def place(buf, x, at):
    i = max(0, int(at * SR)); n = min(len(x), len(buf) - i)
    if n > 0: buf[i:i + n] += x[:n]


def loopable(x, xf=1.0):
    n = int(xf * SR)
    head, tail = x[:n].copy(), x[-n:].copy()
    w = np.linspace(0, 1, n)
    y = x[:-n].copy()
    y[:n] = head * w + tail * (1 - w)
    return y


# ───────── ambiences ─────────
def rain(d=16, lo=700, hi=9000, drops=True, gain=1.0):
    x = bandpass(noise(d), lo, hi)
    x *= 1 + 0.25 * np.sin(2 * np.pi * 0.13 * t_(d))
    if drops:
        for _ in range(int(d * 14)):
            c = bandpass(noise(0.03), 2000, 7000) * env_exp(0.03, 0.006) * rng.uniform(0.3, 1.2)
            place(x, c * 0.0 + c * 0.35 * np.std(x) * 6, rng.uniform(0, d - 0.05))
    return loopable(x * gain, 1.0)


def wind(d=14):
    x = bandpass(noise(d), 80, 700)
    x *= 0.55 + 0.45 * np.sin(2 * np.pi * 0.11 * t_(d) + 1.0) ** 2
    return loopable(x, 1.5)


def crickets(d=14):
    t = t_(d); y = np.zeros_like(t)
    for f0, rate, ph in [(4300, 31, 0.0), (4700, 27, 1.3), (5100, 36, 2.1)]:
        gate = (np.sin(2 * np.pi * rate * t + ph) > 0.2) * (np.sin(2 * np.pi * 0.35 * t + ph) > -0.4)
        y += np.sin(2 * np.pi * f0 * t) * gate * 0.3
    return loopable(y + bandpass(noise(d), 3000, 8000) * 0.01, 1.0)


def fan(d=8):
    t = t_(d)
    x = np.sin(2 * np.pi * 95 * t) * 0.3 + bandpass(noise(d), 200, 1400) * 0.12
    x *= 1 + 0.18 * np.sin(2 * np.pi * 5.2 * t)
    return loopable(x, 0.8)


def murmur(d=12):
    """soft indoor chatter: formant-ish noise syllables"""
    y = np.zeros(int(d * SR))
    t = 0.0
    while t < d - 0.5:
        L = rng.uniform(0.12, 0.28)
        f = rng.uniform(150, 260) * (1 + 0.2 * np.sin(2 * np.pi * rng.uniform(2, 5) * t_(L)))
        ph = np.cumsum(f) / SR * 2 * np.pi
        s = sum(np.sin(ph * k) / k for k in range(1, 12))
        s = bandpass(s, rng.uniform(400, 700), rng.uniform(1500, 2800))
        s *= np.hanning(len(s))
        place(y, s * rng.uniform(0.4, 1), t)
        t += L + (rng.uniform(0.02, 0.1) if rng.random() > 0.2 else rng.uniform(0.3, 0.8))
    return loopable(y, 0.8)


def oxygen(d=8):
    t = t_(d)
    br = np.clip(np.sin(2 * np.pi * 0.28 * t), 0, 1) ** 1.5
    return loopable(bandpass(noise(d), 1500, 7000) * (0.25 + br) * 0.5, 1.0)


def hospital_hum(d=8):
    t = t_(d)
    y = np.sin(2 * np.pi * 100 * t) * 0.2 + bandpass(noise(d), 100, 900) * 0.05
    return loopable(y, 0.8)


# ───────── one-shots ─────────
def phone_ring(rings=3):
    t = t_(rings * 1.9); y = np.zeros_like(t)
    for r in range(rings):
        for k, f in enumerate([880, 1175, 880, 1175, 1568, 1175]):
            s = np.sin(2 * np.pi * f * t_(0.13)) * env_exp(0.13, 0.12, 0.005)
            place(y, s + 0.3 * np.sin(2 * np.pi * f * 2 * t_(0.13)) * env_exp(0.13, 0.05), r * 1.9 + k * 0.15)
    return y


def phone_buzz(n=4):
    y = np.zeros(int(n * 0.9 * SR) + SR)
    for i in range(n):
        d = 0.5; t = t_(d)
        s = np.sin(2 * np.pi * 160 * t) * 0.8 + bandpass(noise(d), 300, 2500) * 0.25
        s *= np.minimum(1, t / 0.02) * np.minimum(1, (d - t) / 0.03)
        place(y, s, i * 0.9)
    return y


def beep(n=8):
    y = np.zeros(int(n * SR) + SR)
    for i in range(n):
        s = np.sin(2 * np.pi * 1000 * t_(0.11)) * np.hanning(int(0.11 * SR))
        place(y, s, i * 1.0)
    return y


def heartbeat(n=8):
    y = np.zeros(int(n * 0.85 * SR) + SR)
    for i in range(n):
        for off, a in [(0, 1.0), (0.2, 0.7)]:
            s = np.sin(2 * np.pi * 55 * t_(0.18)) * env_exp(0.18, 0.05, 0.006) * a
            place(y, s, i * 0.85 + off)
    return y


def tick(n=6):
    y = np.zeros(int(n * SR))
    for i in range(n):
        s = bandpass(noise(0.02), 1800, 6000) * env_exp(0.02, 0.004, 0.0005)
        place(y, s, i * 1.0)
        place(y, s * 0.5, i * 1.0 + 0.5)
    return y


def steps(n=6, gap=0.55, wet=False, soft=False):
    y = np.zeros(int((n * gap + 0.4) * SR))
    for i in range(n):
        d = 0.14
        s = bandpass(noise(d), 60, 500 if soft else 900) * env_exp(d, 0.035, 0.004)
        if wet:
            s = np.pad(s, (0, int(0.25 * SR) - len(s)))
            s += bandpass(noise(0.25), 1500, 6000) * env_exp(0.25, 0.07, 0.01) * 0.5
        place(y, s * rng.uniform(0.75, 1), i * gap + rng.uniform(-0.02, 0.02))
    return y


def thud(d=0.5):
    t = t_(d)
    return np.sin(2 * np.pi * (70 - 35 * t / d) * t) * env_exp(d, 0.12, 0.002) + bandpass(noise(d), 50, 400) * env_exp(d, 0.05) * 0.6


def knock(n=3):
    y = np.zeros(int((n * 0.28 + 0.4) * SR))
    for i in range(n):
        place(y, bandpass(noise(0.1), 100, 900) * env_exp(0.1, 0.025, 0.002) + np.sin(2 * np.pi * 180 * t_(0.1)) * env_exp(0.1, 0.03), i * 0.28)
    return y


def door_slam():
    y = np.zeros(int(1.2 * SR))
    place(y, thud(0.6) * 1.0, 0)
    place(y, bandpass(noise(0.5), 800, 5000) * env_exp(0.5, 0.08) * 0.4, 0.02)
    return y


def crash():
    y = np.zeros(int(2.6 * SR))
    place(y, bandpass(noise(0.9), 200, 6000) * env_exp(0.9, 0.18, 0.002) * 1.2, 0)
    place(y, thud(1.2) * 1.4, 0)
    for f in [310, 540, 870, 1330]:
        place(y, np.sin(2 * np.pi * f * t_(1.4)) * env_exp(1.4, 0.35) * 0.25, 0.01)
    place(y, bandpass(noise(0.4), 2500, 9000) * env_exp(0.4, 0.07) * 0.6, 0.35)  # glass-ish
    return y


def horn(d=1.6):
    t = t_(d)
    y = np.zeros_like(t)
    for f in [220, 277, 330]:
        for k in range(1, 8):
            y += np.sin(2 * np.pi * f * k * t) / k
    y *= np.minimum(1, t / 0.03) * np.minimum(1, (d - t) / 0.15)
    return bandpass(y, 150, 3000)


def truck_pass(d=5.0):
    t = t_(d)
    sw = (t / d) ** 2.2
    y = bandpass(noise(d), 40, 400) * 1.0 + np.sin(2 * np.pi * (48 + 10 * sw) * t) * 0.7
    y += bandpass(noise(d), 800, 3500) * 0.12 * sw
    return y * (0.15 + sw)


def chain_ride(d=6.0):
    y = np.zeros(int(d * SR))
    t = 0
    while t < d - 0.1:
        place(y, bandpass(noise(0.03), 1500, 5000) * env_exp(0.03, 0.007, 0.001), t)
        t += 0.17
    place(y, bandpass(noise(d), 200, 900) * 0.04, 0)
    return y


def van_rattle(d=8.0):
    y = bandpass(noise(d), 40, 350) * 0.4
    t = 0
    while t < d - 0.3:
        place(y, bandpass(noise(0.12), 300, 2600) * env_exp(0.12, 0.03, 0.002) * rng.uniform(0.3, 0.9), t)
        t += rng.uniform(0.18, 0.5)
    for k in range(int(d / 1.3)):
        f = np.linspace(700, 1000, int(0.3 * SR))
        place(y, np.sin(np.cumsum(f) / SR * 2 * np.pi) * np.hanning(len(f)) * 0.12, k * 1.3 + 0.2)
    return y


def cloth(d=0.7):
    return bandpass(noise(d), 300, 3500) * np.hanning(int(d * SR))


def paper(d=1.2):
    y = np.zeros(int(d * SR))
    for _ in range(int(d * 45)):
        place(y, bandpass(noise(0.012), 2500, 9000) * env_exp(0.012, 0.003, 0.0005) * rng.uniform(0.2, 1), rng.uniform(0, d - 0.02))
    return y


def tin_open(d=1.2):
    t = t_(d)
    f = 520 + 380 * (t / d)
    s = bandpass(np.sign(np.sin(np.cumsum(f) / SR * 2 * np.pi)), 400, 3200) * np.minimum(1, t / 0.02) * np.minimum(1, (d - t) / 0.2) * 0.5
    place(s, np.sin(2 * np.pi * 1450 * t_(0.5)) * env_exp(0.5, 0.15), d - 0.55)
    return s


def clink(n=2):
    y = np.zeros(int((n * 0.5 + 0.8) * SR))
    for i in range(n):
        for f, a in [(2400, 1), (3700, 0.6), (5200, 0.3)]:
            place(y, np.sin(2 * np.pi * f * t_(0.6)) * env_exp(0.6, 0.12) * a, i * 0.4)
    return y


def plate(d=2.0):
    y = np.zeros(int(d * SR))
    for k in range(5):
        for f, a in [(1900, 1), (3100, 0.5)]:
            place(y, np.sin(2 * np.pi * f * t_(0.3)) * env_exp(0.3, 0.05) * a * rng.uniform(0.4, 1), 0.2 + k * rng.uniform(0.2, 0.4))
    return y


def pour(d=2.0):
    return bandpass(noise(d), 500, 5000) * (0.5 + 0.5 * np.sin(2 * np.pi * 9 * t_(d))) * np.hanning(int(d * SR)) * 0.8


def digging(d=7.0):
    y = np.zeros(int(d * SR))
    for k in range(int(d / 1.1)):
        place(y, bandpass(noise(0.35), 400, 3500) * env_exp(0.35, 0.1, 0.01) * 0.8, k * 1.1)
        place(y, thud(0.35) * 0.45, k * 1.1 + 0.55)
    return y


def sandal_shuffle(n=4):
    y = np.zeros(int((n * 0.6 + 0.5) * SR))
    for i in range(n):
        place(y, bandpass(noise(0.22), 500, 3500) * np.hanning(int(0.22 * SR)) * 0.8, i * 0.6)
    return y


def splash(d=0.9):
    return bandpass(noise(d), 600, 7000) * env_exp(d, 0.2, 0.01)


def sigh(d=1.6):
    t = t_(d)
    return bandpass(noise(d), 300, 2200) * np.sin(np.pi * t / d) ** 2 * 0.6


def whoosh(d=1.0):
    t = t_(d)
    return bandpass(noise(d), 150, 3000) * np.sin(np.pi * t / d) ** 2


def sting(d=3.5):
    """low emotional drone swell for the heaviest moments"""
    t = t_(d)
    y = (np.sin(2 * np.pi * 55 * t) + 0.6 * np.sin(2 * np.pi * 82.4 * t) + 0.4 * np.sin(2 * np.pi * 110.5 * t))
    return y * np.sin(np.pi * t / d) ** 2


def swish_page(d=0.5):
    return bandpass(noise(d), 1500, 8000) * np.sin(np.pi * np.linspace(0, 1, int(d * SR))) ** 2 * 0.6


JOBS = {
    "rain_loop": lambda: rain(16),
    "rain_heavy": lambda: rain(16, 400, 8000, True, 1.4),
    "wind_loop": lambda: wind(14),
    "crickets_loop": lambda: crickets(14),
    "fan_loop": lambda: fan(8),
    "murmur_loop": lambda: murmur(12),
    "oxygen_loop": lambda: oxygen(8),
    "hospital_hum": lambda: hospital_hum(8),
    "phone_ring": lambda: phone_ring(3),
    "phone_buzz": lambda: phone_buzz(4),
    "beep_loop": lambda: beep(8),
    "heartbeat": lambda: heartbeat(8),
    "tick": lambda: tick(6),
    "steps": lambda: steps(6),
    "steps_soft": lambda: steps(5, 0.6, False, True),
    "steps_wet": lambda: steps(6, 0.5, True),
    "thud": lambda: thud(0.6),
    "knock": lambda: knock(3),
    "door_slam": door_slam,
    "crash": crash,
    "horn": horn,
    "truck_pass": truck_pass,
    "chain_ride": chain_ride,
    "van_rattle": van_rattle,
    "cloth": cloth,
    "paper": paper,
    "tin_open": tin_open,
    "clink": clink,
    "plate": plate,
    "pour": pour,
    "digging": digging,
    "sandal_shuffle": sandal_shuffle,
    "splash": splash,
    "sigh": sigh,
    "whoosh": whoosh,
    "sting": sting,
    "page": swish_page,
}

if __name__ == "__main__":
    only = set(sys.argv[1:])
    for k, fn in JOBS.items():
        if not only or k in only:
            save(k, fn())
