"""Música de fondo (sintetizada, sin derechos de terceros) + efectos + voces, en una sola pista.
Uso: python3 build_music.py <carpeta_trabajo>  ->  mezcla.wav
"""
import json, re, sys, wave
import numpy as np

W = sys.argv[1]
SR = 48000
tl = json.loads(re.sub(r"^window\.TL=|;$", "", open(f"{W}/timeline.js", encoding="utf-8").read().strip()))
total = tl["total"]
N = int(total * SR)
t = np.arange(N) / SR
rng = np.random.default_rng(7)

def note(m):  # MIDI -> Hz
    return 440 * 2 ** ((m - 69) / 12)

def env_ad(n, a, d):
    e = np.ones(n)
    na, nd = min(int(a * SR), n // 2), min(int(d * SR), n // 2)  # el último acorde puede quedar corto
    e[:na] = np.linspace(0, 1, na)
    e[-nd:] *= np.linspace(1, 0, nd)
    return e

# progresiones: intro misteriosa (menor) y resto cálido (mayor)
first_card = next(i["start"] for i in tl["items"] if i["kind"] == "card")
MINOR = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [52, 56, 59]]   # Am F C E
MAJOR = [[48, 52, 55], [57, 60, 64], [53, 57, 60], [55, 59, 62]]   # C Am F G
CH = 4.0  # segundos por acorde
music = np.zeros(N)
k = 0
while k * CH < total:
    st = k * CH
    prog = MINOR if st < first_card else MAJOR
    chord = prog[k % 4]
    i0, n = int(st * SR), int(CH * SR)
    n = min(n, N - i0)
    tt = np.arange(n) / SR
    pad = sum(np.sin(2 * np.pi * note(m) * tt * (1 + d)) for m in chord for d in (-0.002, 0.002))
    music[i0:i0 + n] += 0.022 * pad * env_ad(n, 1.2, 1.2)[:n]
    bass = np.sin(2 * np.pi * note(chord[0] - 12) * tt)
    beat = np.exp(-((tt % 0.667) / 0.25))
    music[i0:i0 + n] += 0.05 * bass * beat
    # arpegio suave
    arp = [chord[0] + 12, chord[1] + 12, chord[2] + 12, chord[1] + 12, chord[2] + 12, chord[0] + 24]
    for j in range(12):
        s0 = int((st + j * CH / 12) * SR)
        if s0 >= N:
            break
        ln = min(int(0.6 * SR), N - s0)
        ta = np.arange(ln) / SR
        f = note(arp[j % 6])
        tone = (np.sin(2 * np.pi * f * ta) + 0.3 * np.sin(4 * np.pi * f * ta)) * np.exp(-ta / 0.18)
        music[s0:s0 + ln] += 0.03 * tone
    k += 1

# voces (24 kHz -> 48 kHz)
with wave.open(f"{W}/voces.wav") as w:
    v = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
voice = np.zeros(N)
up = np.repeat(v, 2)[:N]
voice[:len(up)] = up

# la música baja cuando hay voz
act = np.zeros(N)
for it in tl["items"]:
    if it["kind"] == "line":
        a, b = int(it["start"] * SR), int((it["start"] + it["dur"]) * SR)
        act[a:b] = 1
K = int(0.4 * SR)  # media móvil rápida (suaviza la bajada de volumen)
cs = np.concatenate([[0], np.cumsum(act)])
act = (cs[np.minimum(np.arange(N) + K // 2, N)] - cs[np.maximum(np.arange(N) - K // 2, 0)]) / K
gain = 1 - 0.6 * act
fade = np.minimum(1, np.minimum(t / 1.5, (total - t) / 3))
music *= gain * np.clip(fade, 0, 1)

# efectos
sfx = np.zeros(N)
def add(at, sig):
    i = int(at * SR)
    if i < N:
        sfx[i:i + len(sig)] += sig[: N - i]
for it in tl["items"]:
    if it["kind"] == "card":
        ln = int(0.9 * SR); ta = np.arange(ln) / SR
        noise = rng.standard_normal(ln) * np.sin(np.pi * ta / 0.9) ** 2
        sweep = np.convolve(noise, np.ones(40) / 40, "same")
        add(it["start"], 0.12 * sweep)
        ln = int(1.6 * SR); ta = np.arange(ln) / SR
        bell = sum(np.sin(2 * np.pi * f * ta) * np.exp(-ta / d) for f, d in ((880, .5), (1318, .4), (1760, .3)))
        add(it["start"] + 0.45, 0.06 * bell)
    if it["kind"] == "line" and it.get("stamp"):
        ln = int(0.5 * SR); ta = np.arange(ln) / SR
        thud = np.sin(2 * np.pi * 85 * ta) * np.exp(-ta / 0.12) + 0.3 * rng.standard_normal(ln) * np.exp(-ta / 0.02)
        add(it["start"] + 0.1, 0.35 * thud)

mix = voice * 1.0 + music + sfx
mix /= max(1, np.abs(mix).max() / 0.95)
with wave.open(f"{W}/mezcla.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype(np.int16).tobytes())
print("mezcla lista", round(total / 60, 2), "min")
