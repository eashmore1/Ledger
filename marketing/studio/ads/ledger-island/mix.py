#!/usr/bin/env python3
"""Music + sound design + voices for the "island" ad (all synthesized, royalty-free).

  python ads/ledger-island/mix.py A   -> remotion-app/public/ledger-island/mix-A.wav

Beat times mirror `islandBeats()` in remotion-app/src/ledger3d/IslandAd.tsx.
Surf, gulls, a lonely ukulele, a slam, a phone ding, then a bright island groove. Music ~-22 dB under speech.
"""
import json, os, re, sys

import numpy as np
import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
STUDIO = os.path.dirname(os.path.dirname(HERE))
SR = 48000
END_HOLD = 2.3

v = sys.argv[1] if len(sys.argv) > 1 else "A"
W = json.load(open(os.path.join(STUDIO, "assets", "captions", f"ledger-island-{v}.words.json")))
L = {l["id"]: l for l in W["lines"]}
words = [dict(w, s=w["start_ms"] / 1000) for w in W["words"]]


def word_at(line, rx, nth=0):
    ws = [w for w in words if w["line"] == line and re.match(rx, w["word"], re.I)]
    return (ws[nth] if len(ws) > nth else (ws[0] if ws else {"s": L[line]["start"]}))["s"]


B = dict(
    coco=L["coco"]["start"], say=L["say"]["start"], slam=word_at("say", r"^anything") - 0.05, wave=L["ping"]["start"] - 0.85, ping=L["ping"]["start"],
    room=L["ping"]["start"] + 2.75, what=L["what"]["start"], start=L["start"]["start"], press=word_at("start", r"^start"),
    saved=L["saved"]["start"], end=L["brand"]["start"], cta=L["cta"]["start"],
)
TOTAL = W["total_ms"] / 1000 + END_HOLD
N = int(TOTAL * SR)
t = np.arange(N) / SR
rng = np.random.default_rng(11)


def lowpass(x, fc):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X / np.sqrt(1 + (f / fc) ** 4), len(x))


def highpass(x, fc):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X / np.sqrt(1 + (fc / np.maximum(f, 1)) ** 4), len(x))


def bandpass(x, lo, hi):
    return highpass(lowpass(x, hi), lo)


def place(buf, sig, at, gain=1.0):
    i = int(at * SR)
    if i < 0:
        sig, i = sig[-i:], 0
    j = min(len(buf), i + len(sig))
    if i < len(buf):
        buf[i:j] += sig[: j - i] * gain


def ramp(a, b):
    return np.clip((t - a) / max(1e-3, b - a), 0, 1)


hz = lambda m: 440 * 2 ** ((m - 69) / 12)


def tone(f, dur, kind, vel=1.0):
    n = int(dur * SR); tt = np.arange(n) / SR
    if kind == "pluck":
        s = sum(np.sin(2 * np.pi * f * k * tt) * 0.55 ** (k - 1) for k in range(1, 5)) * np.exp(-tt * 7)
        s *= np.minimum(1, tt / 0.003)
    elif kind == "keys":
        s = sum(np.sin(2 * np.pi * f * k * tt) * 0.5 ** (k - 1) * np.exp(-tt * (2 + k)) for k in range(1, 6))
        s *= np.minimum(1, tt / 0.004)
    elif kind == "pad":
        s = sum(np.sin(2 * np.pi * f * d * tt + k) for k, d in enumerate([1, 1.004, 0.996, 2.002])) * 0.25
        s *= np.minimum(1, tt / 0.25) * np.minimum(1, np.maximum(0, dur - tt) / 0.3)
    elif kind == "bass":
        ph = 2 * np.pi * f * tt
        s = (np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.15 * np.sin(3 * ph)) * np.minimum(1, tt / 0.005) * np.exp(-tt * 2.2)
    elif kind == "bell":
        s = (np.sin(2 * np.pi * f * tt) + 0.45 * np.sin(2 * np.pi * f * 2.76 * tt) + 0.2 * np.sin(2 * np.pi * f * 5.4 * tt)) * np.exp(-tt * 4) * np.minimum(1, tt / 0.002)
    return s * vel


def kick():
    n = int(0.45 * SR); tt = np.arange(n) / SR
    f = 48 + 110 * np.exp(-tt * 28)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 7) * 1.0 + np.exp(-tt * 300) * rng.standard_normal(n) * 0.08


def clap():
    n = int(0.3 * SR); tt = np.arange(n) / SR
    env = sum(np.exp(-np.maximum(0, tt - d) * 60) * (tt >= d) for d in (0, 0.01, 0.022)) / 3 + np.exp(-tt * 14) * 0.6
    return bandpass(rng.standard_normal(n), 900, 6000) * env * 0.7


def hat(open_=False):
    n = int((0.25 if open_ else 0.06) * SR); tt = np.arange(n) / SR
    return highpass(rng.standard_normal(n), 7000) * np.exp(-tt * (14 if open_ else 70)) * 0.35


def whoosh(at, dur=0.5, g=0.5, up=True):
    n = int(dur * SR); tt = np.arange(n) / SR
    noise = rng.standard_normal(n)
    lo = lowpass(noise, 2500) if up else lowpass(noise, 1500)
    env = (tt / dur) ** 2 if up else np.sin(np.pi * tt / dur) ** 2
    place(sfx, highpass(lo, 300) * env * g, at - (dur if up else dur / 2))


def pop(at, f=520, g=0.35):
    n = int(0.12 * SR); tt = np.arange(n) / SR
    place(sfx, np.sin(2 * np.pi * (f * 0.6 + f * np.exp(-tt * 40)) * tt) * np.exp(-tt * 28) * g, at)


def tick(at, f=1800, g=0.12):
    n = int(0.05 * SR); tt = np.arange(n) / SR
    place(sfx, np.sin(2 * np.pi * f * tt) * np.exp(-tt * 90) * g, at)


def impact(at, g=0.9):
    place(sfx, kick() * 1.2, at, g)
    n = int(1.4 * SR); tt = np.arange(n) / SR
    place(sfx, lowpass(rng.standard_normal(n), 120) * np.exp(-tt * 6) * 0.35, at, g)


# ---------------- voices ----------------
vo, vsr = sf.read(os.path.join(STUDIO, "assets", "audio", f"ledger-island-{v}.wav"), dtype="float32")
voice = np.interp(t, np.arange(len(vo)) / vsr, vo, right=0)
voice = voice + 0.12 * highpass(voice, 3500)
n = int(0.35 * SR); ir = rng.standard_normal(n) * np.exp(-np.arange(n) / SR / 0.06); ir[0] = 0; ir /= np.sqrt((ir ** 2).sum())
m = 1 << (N + n).bit_length()
voice = voice + 0.05 * np.fft.irfft(np.fft.rfft(voice, m) * np.fft.rfft(ir, m), m)[:N]

env = np.convolve(np.abs(voice), np.ones(1200) / 1200, "same")
speaking = np.clip(env / (np.percentile(env[env > 1e-4], 60) * 0.5), 0, 1)
hold = speaking.copy()
for k in range(-int(0.20 * SR), int(0.15 * SR) + 1, int(0.01 * SR)):
    hold = np.maximum(hold, np.roll(speaking, -k))
speaking = np.convolve(hold, np.ones(2400) / 2400, "same")
duck = 10 ** ((-22 + 8 * (1 - speaking)) / 20)

mus = np.zeros(N); drums = np.zeros(N); sfx = np.zeros(N); amb = np.zeros(N)

# ---------------- island: surf, gulls, a lonely uke, then the slam ----------------
swell = 0.55 + 0.45 * np.sin(2 * np.pi * 0.13 * t)
amb += lowpass(rng.standard_normal(N), 700) * 0.05 * swell
amb += highpass(lowpass(rng.standard_normal(N), 4500), 1500) * 0.012 * swell


def gull(at, g=0.18):
    n = int(0.55 * SR); tt = np.arange(n) / SR
    f = 1500 + 900 * np.sin(np.pi * np.minimum(1, tt / 0.45)) + 35 * np.sin(2 * np.pi * 24 * tt)
    place(sfx, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / tt[-1]) ** 1.5 * g, at)


gull(0.8); gull(1.45, 0.14); gull(B["slam"] + 0.2, 0.2)
# lonely ukulele: sparse minor arpeggio, then a comic "wah wah" under "ALONE"
for k, (at, mm) in enumerate([(0.1, 57), (0.9, 60), (1.7, 64), (2.5, 60), (3.4, 57), (4.2, 60), (5.0, 64), (5.8, 52), (6.4, 57)]):
    if at < B["say"]:
        place(mus, tone(hz(mm), 1.2, "pluck", 0.11), at)
for i, (ff, dd) in enumerate([(233, 0.45), (220, 0.45), (208, 0.45), (185, 0.9)]):
    n = int(dd * SR); tt = np.arange(n) / SR
    saw = ((ff * tt * (1 + 0.012 * np.sin(2 * np.pi * 5 * tt))) % 1) * 2 - 1
    place(sfx, lowpass(saw, 900) * np.exp(-tt * 1.5) * np.minimum(1, tt / 0.03) * 0.10, 2.62 + sum([0.45, 0.45, 0.45][:i]))
# talking to the coconut: a thunk each time he taps it
for at in (B["coco"] + 1.0, B["coco"] + 2.1):
    n = int(0.12 * SR); tt = np.arange(n) / SR
    place(sfx, np.sin(2 * np.pi * (180 + 120 * np.exp(-tt * 30)) * tt) * np.exp(-tt * 28) * 0.4, at)
# SLAM: wood crack, books topple, cards flutter, a duck of silence
n = int(0.1 * SR); tt = np.arange(n) / SR
place(sfx, bandpass(rng.standard_normal(n), 700, 5500) * np.exp(-tt * 50) * 0.9, B["slam"])
impact(B["slam"], 0.7)
for j in range(6):
    n = int(0.12 * SR); tt = np.arange(n) / SR
    place(sfx, bandpass(rng.standard_normal(n), 2500, 8000) * np.exp(-tt * 40) * 0.15, B["slam"] + 0.1 + j * 0.07)
for j, at in enumerate((0.15, 0.3, 0.48)):
    n = int(0.2 * SR); tt = np.arange(n) / SR
    place(sfx, np.sin(2 * np.pi * (120 + 60 * j) * tt) * np.exp(-tt * 20) * 0.45, B["slam"] + at)   # books thump
# the coconut rolls away and splashes
n = int(0.5 * SR); tt = np.arange(n) / SR
place(sfx, bandpass(rng.standard_normal(n), 300, 2200) * np.exp(-tt * 7) * 0.35, B["slam"] + 1.6)
pop(B["slam"] + 1.62, 240, 0.3)
# a big wave sweeps the phone ashore
whoosh(B["wave"] + 0.55, 0.9, 0.45, up=True)
n = int(1.6 * SR); tt = np.arange(n) / SR
place(sfx, bandpass(rng.standard_normal(n), 250, 1800) * np.clip(np.sin(np.pi * tt / tt[-1]), 0, None) ** 1.2 * 0.3, B["wave"] + 0.4)
# the phone: two-tone notification ding, and everything goes quiet
for i, mm in enumerate([88, 95]):
    place(sfx, tone(hz(mm), 0.9, "bell", 0.24), B["ping"] - 0.3 + i * 0.12)
place(sfx, lowpass(rng.standard_normal(int(0.25 * SR)), 180) * 0.25, B["ping"] - 0.3)
for mm in (45, 52, 57, 60):
    place(mus, tone(hz(mm + 12), B["what"] - B["ping"] + 0.3, "pad", 0.04), B["ping"] - 0.1)
for i, mm in enumerate([84, 88, 91]):
    place(sfx, tone(hz(mm), 1.0, "bell", 0.06), B["room"] + 0.15 + i * 0.3)                 # friends in the room
pop(B["what"] - 0.02, 560, 0.28)
# bright island groove from "Yep. Hit start": ukulele, bass, shaker, soft kick
BPM = 112; beat = 60 / BPM; bar = 4 * beat
prog = [[48, 52, 55, 60], [53, 57, 60, 65], [55, 59, 62, 67], [57, 60, 64, 69]]
k, at = 0, B["start"] - 0.02
while at < TOTAL:
    ch = prog[k % 4]
    for e8 in range(8):
        place(mus, tone(hz(ch[0] - 12), beat / 2 * 0.9, "bass", 0.30), at + e8 * beat / 2) if e8 % 2 == 0 else None
        place(mus, tone(hz(ch[[1, 2, 3, 2, 1, 2, 3, 2][e8] % 4] + 12), 0.28, "pluck", 0.10), at + e8 * beat / 2)
    for b4 in range(4):
        place(drums, kick() * 0.7, at + b4 * beat, 0.7)
        place(drums, hat(), at + b4 * beat, 0.45)
        place(drums, hat(), at + b4 * beat + beat / 2, 0.55)
        if b4 % 2 == 1:
            place(drums, clap(), at + b4 * beat, 0.35)
    at += bar; k += 1
drums *= 1 - ramp(B["end"] + 1.8, B["end"] + 2.3)
for mm in [60, 64, 67, 72, 76]:
    place(mus, tone(hz(mm), 3.0, "keys", 0.04), B["end"] - 0.05)
music = (mus + drums) * (1 - ramp(TOTAL - 0.8, TOTAL))

# ---------------- sfx ----------------
impact(B["press"] - 0.04, 0.45)
pop(B["press"] + 0.02, 700, 0.4)
for i in range(10):
    tick(B["press"] + 0.25 + i * 0.14, 2200, 0.05)
whoosh(B["saved"] + 0.02, 0.45, 0.35, up=True)          # rafts arrive
for j, at in enumerate((0.05, 0.22, 0.4)):
    pop(B["saved"] + at, 420 + 120 * j, 0.3)
    n = int(0.3 * SR); tt = np.arange(n) / SR
    place(sfx, bandpass(rng.standard_normal(n), 300, 2400) * np.exp(-tt * 12) * 0.25, B["saved"] + at)
for i, mm in enumerate([84, 88, 91, 96]):
    place(sfx, tone(hz(mm), 1.0, "bell", 0.07), B["saved"] + 0.7 + i * 0.12)
whoosh(B["end"] + 0.05, 0.4, 0.3, up=True)
pop(B["cta"], 600, 0.35)

# ---------------- mix ----------------
def rms(x):
    return np.sqrt(np.mean(x[np.abs(x) > 1e-4] ** 2) + 1e-12)


music = music / rms(music) * rms(voice)
sfx_duck = 10 ** ((-8 * speaking) / 20)
amb_duck = 10 ** ((-14 * speaking) / 20)
bg = music * duck + sfx * 0.45 * sfx_duck + amb * 0.8 * amb_duck
mix = np.tanh((voice + bg) * 0.9) / 0.9
stereo = np.stack([mix + 0.004 * np.roll(amb, 240), mix + 0.004 * np.roll(amb, -240)], 1)
out = os.path.join(STUDIO, "remotion-app", "public", "ledger-island", f"mix-{v}.wav")
sf.write(out, (stereo / np.abs(stereo).max() * 0.9).astype(np.float32), SR)
print(f"{v}: {TOTAL:.2f}s -> {out}")
worst = 99
for ln in W["lines"]:
    a, b = int(ln["start"] * SR), int(ln["end"] * SR)
    snr = 10 * np.log10(np.mean(voice[a:b] ** 2) / (np.mean(bg[a:b] ** 2) + 1e-12))
    worst = min(worst, snr)
    if os.environ.get("REPORT"):
        print(f"  {ln['id']:7s} voice/background {snr:5.1f} dB")
print(f"  worst line voice/background: {worst:.1f} dB")
