# Pasa voces_fuente/ a juego/voces/: a los chicos les aplica el filtro de voz de nene (sube el tono y achica la "garganta")
# y arma juego/voces/mapa.json (texto -> archivo) para que el juego las encuentre.
#   python procesar.py [intensidad]   intensidad: 0 = sin filtro, 1 = normal (por defecto), 1.3 = más nene, 0.7 = más suave
import json, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tono import f0

RAIZ = "C:/Users/Fede/Claude Code/probando celu"
FUENTE, DEST = RAIZ + "/voces_fuente", RAIZ + "/juego/voces"
INT = float(sys.argv[1]) if len(sys.argv) > 1 else 1.0
os.makedirs(DEST, exist_ok=True)
M = json.load(open(FUENTE + "/manifiesto.json", encoding="utf-8"))

# tono buscado (Hz) para cada chico: Santino 5 años, los de primaria un poco más grandes, Tobías de sexto
def meta(quien):
    if quien.startswith("Santino") or quien == "Todos": return 380
    if quien == "Tobías": return 240
    if quien in ("Martina", "Alena"): return 360
    return 320

# tono propio de cada voz, medido en sus audios
tono_voz = {}
for t in M:
    if t["chico"] and t["voz"] not in tono_voz:
        muestras = [os.path.join(FUENTE, x["archivo"]) for x in M if x["voz"] == t["voz"]][:6]
        hz = sorted(f0(m) for m in muestras if os.path.exists(m))
        tono_voz[t["voz"]] = hz[len(hz) // 2] if hz else 0

def filtro(t):
    if not t["chico"] or INT <= 0: return None
    base = tono_voz.get(t["voz"]) or 250
    R = max(1.0, meta(t["lineas"][0]["quien"]) / base) ** INT
    R = min(R, 1.32)
    if R < 1.03: return None
    F = min(1.12, max(1.03, R ** 0.42))  # la "garganta" más chica
    P = R / F                            # el resto, solo tono
    return f"asetrate=44100*{F:.4f},aresample=44100,atempo={1 / F:.4f},rubberband=pitch={P:.4f}:formant=preserved,highpass=f=110"

def hacer(t):
    src = os.path.join(FUENTE, t["archivo"])
    if not os.path.exists(src): return (t["archivo"], "falta")
    af = filtro(t)
    cad = ["ffmpeg", "-v", "error", "-y", "-i", src]
    cad += ["-af", (af + "," if af else "") + "loudnorm=I=-16:TP=-1.5:LRA=11"]
    cad += ["-ac", "1", "-ar", "44100", "-b:a", "80k", os.path.join(DEST, t["archivo"])]
    r = subprocess.run(cad, capture_output=True, text=True)
    return (t["archivo"], r.stderr.strip()[:200] if r.returncode else "")

with ThreadPoolExecutor(6) as ex: res = list(ex.map(hacer, M))
mal = [r for r in res if r[1]]

def clave(s):
    return re.sub(r"\s+", " ", s.replace("💭", "")).strip()
mapa = {}
for t in M:
    if not os.path.exists(os.path.join(DEST, t["archivo"])): continue
    for l in t["lineas"]:
        k = clave(l["texto_juego"])
        mapa.setdefault(k, t["archivo"])
        mapa[l["quien"] + "|" + k] = t["archivo"]
json.dump(mapa, open(DEST + "/mapa.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
peso = sum(os.path.getsize(os.path.join(DEST, f)) for f in os.listdir(DEST))
print(f"audios {len(M) - len(mal)} de {len(M)}, intensidad {INT}, {peso / 1e6:.1f} MB, claves {len(mapa)}")
print("tono de las voces de chicos:", {k[:6]: round(v) for k, v in tono_voz.items()})
for m in mal: print("ERR", m)
