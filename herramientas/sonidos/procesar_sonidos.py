# Pasa sonidos_fuente/ (lo que generó ElevenLabs) a juego/sonidos/: recorta silencios, empareja volumen,
# efectos y ambientes en mono, músicas en estéreo; arma juego/sonidos/lista.json para el juego.
import os, re, json, glob, subprocess
import numpy as np

RAIZ = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
FUENTE, DEST = os.path.join(RAIZ, "sonidos_fuente"), os.path.join(RAIZ, "juego", "sonidos")
os.makedirs(DEST, exist_ok=True)
SR = 44100

def leer(ruta, canales):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", ruta, "-ac", str(canales), "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, canales).copy()

def escribir(x, ruta, kbps):
    p = subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", str(x.shape[1]), "-i", "-", "-b:a", f"{kbps}k", ruta],
                       input=np.ascontiguousarray(x, np.float32).tobytes(), capture_output=True)
    if p.returncode: raise RuntimeError(p.stderr.decode()[:300])

def efecto(x, nombre):
    m = x[:, 0]
    env = np.convolve(np.abs(m), np.ones(220) / 220, "same")
    pico = env.max()
    if pico < 1e-4: return None  # vino mudo
    act = np.where(env > pico * (0.008 if nombre.startswith("jingle") else 0.04))[0]
    ini = max(0, act[0] - int(0.004 * SR))
    fin = min(len(m), act[-1] + int(0.06 * SR))
    if nombre.startswith("paso_") or nombre.startswith("aterriza"): fin = min(fin, ini + int(0.32 * SR))
    if nombre.startswith("ui_"): fin = min(fin, ini + int(0.35 * SR))
    y = m[ini:fin].copy()
    f = min(len(y), int((0.25 if nombre.startswith("jingle") else 0.03) * SR)); y[-f:] *= np.linspace(1, 0, f)
    y *= 0.89 / (np.abs(y).max() + 1e-9)  # pico a -1 dB; el juego pone el volumen de cada uno
    return y[:, None]

def ambiente(x):
    m = x[:, 0]
    rms = np.sqrt(np.mean(m ** 2)) + 1e-9
    y = m * (10 ** (-24 / 20) / rms)          # todos los ambientes al mismo nivel medio
    y = np.clip(y, -0.95, 0.95)
    return y[:, None]

def musica(x):
    m = x.mean(axis=1)
    env = np.convolve(np.abs(m), np.ones(2205) / 2205, "same")
    act = np.where(env > env.max() * 0.02)[0]
    y = x[: act[-1] + int(0.2 * SR)].copy()  # sin silencio al final
    rms = np.sqrt(np.mean(y ** 2)) + 1e-9
    y *= 10 ** (-17 / 20) / rms
    return np.clip(y, -0.98, 0.98)

lista = {"sfx": {}, "amb": {}, "mus": {}}
for ruta in sorted(glob.glob(os.path.join(FUENTE, "*.mp3"))):
    n = os.path.basename(ruta)[:-4]
    if n.startswith("prueba"): continue
    if n.startswith("mus_"):
        escribir(musica(leer(ruta, 2)), os.path.join(DEST, n + ".mp3"), 128); lista["mus"][n[4:]] = n + ".mp3"
    elif n.startswith("amb_"):
        escribir(ambiente(leer(ruta, 1)), os.path.join(DEST, n + ".mp3"), 80); lista["amb"][n[4:]] = n + ".mp3"
    else:
        y = efecto(leer(ruta, 1), n)
        if y is None: print("mudo, se saltea:", n); continue
        escribir(y, os.path.join(DEST, n + ".mp3"), 96)
        lista["sfx"].setdefault(re.sub(r"_\d+$", "", n), []).append(n + ".mp3")
json.dump(lista, open(os.path.join(DEST, "lista.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
peso = sum(os.path.getsize(f) for f in glob.glob(os.path.join(DEST, "*.mp3")))
print(f"efectos {len(lista['sfx'])} ({sum(len(v) for v in lista['sfx'].values())} archivos), ambientes {len(lista['amb'])}, músicas {len(lista['mus'])}, {peso / 1e6:.1f} MB")
