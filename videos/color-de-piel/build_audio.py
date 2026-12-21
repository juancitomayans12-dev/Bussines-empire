"""Genera las voces (edge-tts), la línea de tiempo y la pista de audio del video.
Uso: python3 build_audio.py <carpeta_trabajo> [guion.txt]
Salida en la carpeta de trabajo: voz/NNN.mp3, timeline.js (datos para render.html), voces.wav
"""
import asyncio, json, os, re, subprocess, sys
import numpy as np
import certifi
# En este entorno el tráfico HTTPS pasa por un proxy con su propio certificado.
if os.path.exists('/root/.ccr/ca-bundle.crt'):
    certifi.where = lambda: '/root/.ccr/ca-bundle.crt'
import edge_tts

HERE = os.path.dirname(os.path.abspath(__file__))
WORK = sys.argv[1]
GUION = sys.argv[2] if len(sys.argv) > 2 else f"{HERE}/guion.txt"
os.makedirs(f"{WORK}/voz", exist_ok=True)
SR = 24000
FPS = 30

VOICES = {
    "L": dict(voice="es-AR-ElenaNeural", rate="-2%", pitch="+0Hz"),
    "T": dict(voice="es-AR-TomasNeural", rate="+4%", pitch="+0Hz"),
    "S": dict(voice="es-MX-JorgeNeural", rate="-8%", pitch="-12Hz"),
    "M": dict(voice="es-CO-SalomeNeural", rate="+6%", pitch="+18Hz"),
    "V": dict(voice="es-CL-CatalinaNeural", rate="+4%", pitch="+8Hz"),
    "N": dict(voice="es-AR-TomasNeural", rate="-6%", pitch="-4Hz"),  # narrador
}

def parse():
    items, chap = [], -1
    for raw in open(GUION, encoding="utf-8"):
        raw = raw.rstrip("\n")
        if not raw.strip() or raw.startswith("#"):
            continue
        if raw.startswith("== "):
            title, sub = [x.strip() for x in raw[3:].split("|")]
            chap += 1
            items.append(dict(kind="card", title=title, sub=sub, chap=chap))
            continue
        m = re.match(r"^([LTSMVN]): (.*?)\s*(\{(.*)\})?$", raw)
        who, text, tags = m.group(1), m.group(2), m.group(4) or ""
        o = {}
        say = re.search(r"say=(.*)$", tags)
        if say:
            o["say"] = say.group(1).strip()
            tags = tags[: say.start()]
        for k, v in re.findall(r"(\w+)=(\S+)", tags):
            o[k] = int(v) if v.isdigit() else v
        items.append(dict(kind="line", who=who, text=text, chap=max(chap, 0), **o))
    return items

async def tts(i, it, sem):
    path = f"{WORK}/voz/{i:03d}.mp3"
    meta = f"{WORK}/voz/{i:03d}.json"
    if os.path.exists(path) and os.path.exists(meta):
        return
    async with sem:
        for attempt in range(4):
            try:
                c = edge_tts.Communicate(it.get("say", it["text"]), boundary="WordBoundary", **VOICES[it["who"]])
                audio, words = bytearray(), []
                async for ch in c.stream():
                    if ch["type"] == "audio":
                        audio += ch["data"]
                    elif ch["type"] == "WordBoundary":
                        words.append([ch["offset"] / 1e7, ch["duration"] / 1e7, ch["text"]])
                open(path, "wb").write(audio)
                json.dump(words, open(meta, "w"))
                return
            except Exception as e:  # red inestable: reintentar
                print("retry", i, e)
                await asyncio.sleep(2 + attempt * 3)
        raise RuntimeError(f"TTS falló en la línea {i}")

def pcm(path):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", path, "-f", "s16le", "-ac", "1", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768

async def main():
    items = parse()
    sem = asyncio.Semaphore(4)
    await asyncio.gather(*[tts(i, it, sem) for i, it in enumerate(items) if it["kind"] == "line"])

    t, prev, segs, out = 0.8, None, [], []
    for i, it in enumerate(items):
        if it["kind"] == "card":
            t += 0.4
            it.update(start=round(t, 3), dur=3.4)
            t += 3.4 + 0.3
            prev = None
            out.append(it)
            continue
        a = pcm(f"{WORK}/voz/{i:03d}.mp3")
        # recortar silencio final que deja el TTS
        nz = np.nonzero(np.abs(a) > 0.01)[0]
        a = a[: (nz[-1] + int(0.08 * SR)) if len(nz) else len(a)]
        t += 0.0 if prev is None else (0.28 if prev == it["who"] else 0.42)
        dur = len(a) / SR
        hop = SR // FPS
        env = [float(np.sqrt(np.mean(a[k:k + hop] ** 2))) for k in range(0, len(a), hop)]
        mx = max(env) or 1
        it.update(start=round(t, 3), dur=round(dur, 3), env=[round(min(1, e / mx * 1.25), 2) for e in env],
                  words=json.load(open(f"{WORK}/voz/{i:03d}.json")))
        segs.append((t, a))
        t += dur
        prev = it["who"]
        out.append(it)
    total = t + 2.5
    track = np.zeros(int(total * SR) + SR, np.float32)
    for st, a in segs:
        k = int(st * SR)
        track[k:k + len(a)] += a
    import wave
    with wave.open(f"{WORK}/voces.wav", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(track, -1, 1) * 32767).astype(np.int16).tobytes())
    cards = [it["start"] for it in out if it["kind"] == "card"]
    json.dump(cards, open(f"{WORK}/cards.json", "w"))
    with open(f"{WORK}/timeline.js", "w", encoding="utf-8") as f:
        f.write("window.TL=" + json.dumps(dict(total=round(total, 2), items=out), ensure_ascii=False) + ";")
    print(f"líneas: {len(segs)}  duración: {total/60:.1f} min")

asyncio.run(main())
