# "Todos" (los chicos de la salita a coro): suma a Martina y Ramiro sobre la voz de Santino
import json, os, sys, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import el
from grabar_datos import vid
RAIZ = "C:/Users/Fede/Claude Code/probando celu"
FUENTE, DEST = RAIZ + "/voces_fuente", RAIZ + "/juego/voces"
M = json.load(open(FUENTE + "/manifiesto.json", encoding="utf-8"))
coro = [("Lucia - Warm, Expressive and", 1.12, 1.05), ("Facundo - Rhythmic and Expre", 1.18, 1.3)]
for t in M:
    if not any(l["quien"] == "Todos" for l in t["lineas"]): continue
    capas = [os.path.join(DEST, t["archivo"])]
    for i, (nom, F, P) in enumerate(coro):
        crudo = os.path.join(FUENTE, f"coro{i}_" + t["archivo"])
        if not os.path.exists(crudo): el.tts(vid(nom), t["pedido"], crudo)
        listo = crudo.replace(".mp3", "_f.wav")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", crudo, "-af", f"asetrate=44100*{F},aresample=44100,atempo={1/F:.4f},rubberband=pitch={P}:formant=preserved,adelay={60 + 70*i}", "-ac", "1", listo], check=True)
        capas.append(listo)
    salida = os.path.join(DEST, "coro_" + t["archivo"])
    subprocess.run(["ffmpeg", "-v", "error", "-y"] + sum((["-i", c] for c in capas), []) + ["-filter_complex", f"amix=inputs={len(capas)}:normalize=0,volume=0.75,loudnorm=I=-16:TP=-1.5", "-ac", "1", "-b:a", "80k", salida], check=True)
    mapa = json.load(open(DEST + "/mapa.json", encoding="utf-8"))
    for l in t["lineas"]:
        if l["quien"] == "Todos": mapa["Todos|" + l["texto_juego"].strip()] = "coro_" + t["archivo"]
        if all(x["quien"] == "Todos" for x in t["lineas"]): mapa[l["texto_juego"].strip()] = "coro_" + t["archivo"]
    json.dump(mapa, open(DEST + "/mapa.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print("coro", t["texto"])
