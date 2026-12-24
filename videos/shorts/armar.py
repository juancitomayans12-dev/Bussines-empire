"""Voces, tiempos, música y mezcla de un short.  Uso: python3 armar.py <id> <carpeta_trabajo>"""
import asyncio, json, os, subprocess, sys, wave
import numpy as np, certifi
if os.path.exists('/root/.ccr/ca-bundle.crt'):
    certifi.where = lambda: '/root/.ccr/ca-bundle.crt'
import edge_tts
SID, W = sys.argv[1:3]
os.makedirs(W, exist_ok=True)
SR, FPS = 48000, 30
VOZ = {"N": dict(voice="es-AR-TomasNeural", rate="+12%", pitch="+0Hz"),
       "K": dict(voice="es-MX-JorgeNeural", rate="+6%", pitch="-18Hz"),   # Ika
       "C": dict(voice="es-UY-MateoNeural", rate="-6%", pitch="-22Hz"),   # chimpancé
       "F": dict(voice="es-AR-ElenaNeural", rate="+12%", pitch="+0Hz"),   # narradora
       "B": dict(voice="es-MX-JorgeNeural", rate="-4%", pitch="-30Hz"),   # el brazo dormido
       "P": dict(voice="es-UY-MateoNeural", rate="+8%", pitch="+45Hz")}   # la paloma
L = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "guiones.json"), encoding="utf-8"))[SID]

async def voz(i, l):
    for k in range(5):
        try:
            a, ws = bytearray(), []
            async for c in edge_tts.Communicate(l["t"], boundary="WordBoundary", **VOZ[l["w"]]).stream():
                if c["type"] == "audio": a += c["data"]
                elif c["type"] == "WordBoundary": ws.append(c["offset"] / 1e7)
            open(f"{W}/{i:02d}.mp3", "wb").write(a); l["words"] = ws; return
        except Exception as e:
            print("reintento", i, type(e).__name__); await asyncio.sleep(2 + 3 * k)
    raise RuntimeError(f"voz {i}")
async def todas():
    for i, l in enumerate(L): await voz(i, l)
asyncio.run(todas())

t, partes = 0.05, []
for i, l in enumerate(L):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", f"{W}/{i:02d}.mp3", "-f", "s16le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    a = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
    nz = np.nonzero(np.abs(a) > .012)[0]
    s0, s1 = max(0, nz[0] - 960), min(len(a), nz[-1] + 2400)
    a = a[s0:s1] / max(.05, np.sqrt(np.mean(a[s0:s1] ** 2))) * .11
    l["words"] = [max(0, x - s0 / SR) for x in l["words"]]
    l["start"], l["dur"] = round(t, 3), round(len(a) / SR, 3)
    h = SR // FPS; e = np.array([np.sqrt(np.mean(a[k:k + h] ** 2)) for k in range(0, len(a), h)])
    l["env"] = [round(float(x), 2) for x in np.minimum(1, e / e.max() * 1.2)]
    partes.append((t, a)); t += len(a) / SR + ((.12 if l["t"].endswith("?") else .07) if SID.endswith("-v2") else .30 if l["t"].endswith("?") else .16)
total = t + .35
N = int(total * SR); voces = np.zeros(N + SR); act = np.zeros(N)
for s, a in partes:
    k = int(s * SR); voces[k:k + len(a)] += a; act[k:k + len(a)] = 1
voces = voces[:N]

# música: base rítmica alegre a 112 bpm, sintetizada
rng = np.random.default_rng(3); m = np.zeros(N + SR); PRO = SID.endswith('-v2'); b = 60 / (132 if PRO else 112)
def pon(at, sig, g):
    k = int(at * SR)
    if 0 <= k < N: m[k:k + len(sig)] += g * sig[:len(m) - k]
x = np.arange(int(.35 * SR)) / SR
kick = np.sin(2 * np.pi * (48 * x + 9 * (1 - np.exp(-x / .03)))) * np.exp(-x / .11)
hat = np.diff(rng.standard_normal(int(.05 * SR) + 1)) * np.exp(-np.arange(int(.05 * SR)) / SR / .012)
clap = np.diff(rng.standard_normal(int(.14 * SR) + 1)) * np.exp(-np.arange(int(.14 * SR)) / SR / .035)
nota = lambda n, d=.22: (lambda y: (np.sin(2*np.pi*440*2**((n-69)/12)*y) + .35*np.sin(4*np.pi*440*2**((n-69)/12)*y)) * np.exp(-y/d) * np.minimum(1, y/.004))(np.arange(int(.6*SR))/SR)
tr = sum(map(ord, SID)) % 5; prog = [[57,60,64],[53,57,60],[60,64,67],[55,59,62]]
for q in range(int(total / b) + 1):
    ch = [n + tr for n in prog[q // 4 % 4]]; at = q * b
    pon(at, kick, .30 if q % 2 == 0 else .12)
    if q % 2: pon(at, clap, .035)
    for e in (0, .5): pon(at + e * b, hat, .02)
    pon(at, nota(ch[0] - 24, .3), .13)
    for e, n in ((0, ch[0] + 12), (.5, ch[1] + 12), (.75, ch[2] + 12)): pon(at + e * b, nota(n, .12), .05)
if PRO:   # bajo saltarín, bombo en cada tiempo y arpegio agudo
    for q in range(int(total / b) + 1):
        ch = [n + tr for n in prog[q // 4 % 4]]; at = q * b
        if q % 2: pon(at, kick, .22)
        pon(at + b / 2, nota(ch[0] - 12, .1), .12)
        for e in range(4): pon(at + e * b / 4, nota(ch[(q + e) % 3] + 24, .06), .03)
m = m[:N]
K = int(.2 * SR); cs = np.concatenate([[0], np.cumsum(act)]); ix = np.arange(N)
m *= 1 - .5 * (cs[np.minimum(ix + K//2, N)] - cs[np.maximum(ix - K//2, 0)]) / K
m *= np.minimum(1, (total - ix / SR) / .3)

# efectos: soplido en cada cambio de escena y golpe en cada cartel
fx = np.zeros(N + SR); pv = None
for l in L:
    k = int(l["start"] * SR)
    if l.get("v") and l["v"] != pv and k > SR:
        n = int(.28 * SR); y = np.convolve(rng.standard_normal(n), np.ones(14)/14, "same") * np.sin(np.pi*np.arange(n)/n)**2
        fx[k - n//2:k - n//2 + n] += .30 * y
    pv = l.get("v", pv)
    if l.get("big"):
        y = np.arange(int(.3 * SR)) / SR; k2 = k + int(.25 * SR)
        fx[k2:k2 + len(y)] += .28 * np.sin(2*np.pi*(150*y - 120*y*y)) * np.exp(-y/.08)
def seno(f, d, g=.2):   # f: frecuencia (número o función de t)
    y = np.arange(int(d * SR)) / SR; fr = f(y) if callable(f) else np.full(len(y), float(f))
    return g * np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.minimum(1, y / .005) * np.minimum(1, (d - y) / .05)
def cola(*s): return np.concatenate(s)
SND = {
 "sirena": lambda: seno(lambda y: 750 + 250 * np.sign(np.sin(2*np.pi*3*y)), 1.3, .09),
 "boing": lambda: seno(lambda y: 180 + 260 * y + 90 * np.sin(2*np.pi*14*y) * np.exp(-5*y), .45, .2),
 "ring": lambda: seno(2100, .8, .1) * (np.sin(2*np.pi*22*np.arange(int(.8*SR))/SR) > 0),
 "gallo": lambda: cola(seno(620, .12, .13), seno(820, .12, .13), seno(lambda y: 1050 - 500*y, .5, .13)),
 "trompeta": lambda: sum(cola(seno(392*k, .12, .1/k), seno(523*k, .12, .1/k), seno(659*k, .45, .1/k)) for k in (1, 2, 3)),
 "sube": lambda: seno(lambda y: 200 * 2 ** (4 * y), .6, .12),
 "pum": lambda: seno(lambda y: 40 + 130 * np.exp(-y/.06), .5, .55) * np.exp(-np.arange(int(.5*SR))/SR/.15),
 "tada": lambda: sum(cola(seno(523*k, .1, .09), seno(784*k, .55, .09)) for k in (1, 1.26, 1.5)),
 "misterio": lambda: sum(seno(lambda y, k=k: k * (1 + .01*np.sin(2*np.pi*6*y)), 1.6, .07) for k in (110, 131, 156)),
 "foto": lambda: cola(np.diff(rng.standard_normal(1201)) * .1, np.zeros(2400), np.diff(rng.standard_normal(1801)) * .1)}
for l in L:
    if l.get("snd"):
        y = SND[l["snd"]](); k = int((l["start"] + l.get("sh", 0)) * SR); fx[k:k + len(y)] += y[:len(fx) - k]
    if l.get("snd2"):   # golpe justo en la palabra "mentira"
        w = [i for i, x in enumerate(l["t"].split()) if "mentira" in x][0]
        y = SND[l["snd2"]](); k = int((l["start"] + l["words"][w]) * SR); fx[k:k + len(y)] += y[:len(fx) - k]
mix = voces + m * .55 + fx[:N]; mix *= .9 / max(.9, np.abs(mix).max())
with wave.open(f"{W}/mezcla.wav", "wb") as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((mix * 32767).astype(np.int16).tobytes())
json_ = json.dumps(dict(id=SID, total=round(total, 2), items=L), ensure_ascii=False)
open(f"{W}/timeline.js", "w", encoding="utf-8").write("window.TL=" + json_ + ";")
print(SID, round(total, 1), "s")
