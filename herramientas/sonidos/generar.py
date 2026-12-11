# genera sonidos / ambientes / músicas del plan en sonidos_fuente/ (saltea los que ya existen)
import os, sys, subprocess, json
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from plan import SFX, AMB, MUS
S = "C:/Users/Fede/.claude/skills/threejs-audio-generator/scripts/threejs_audio_asset.py"
OUT = "C:/Users/Fede/Claude Code/probando celu/sonidos_fuente"
os.makedirs(OUT, exist_ok=True)
que = sys.argv[1]
tareas = []
if que == "sfx":
    for k, (d, p, n) in SFX.items():
        for i in range(n): tareas.append((f"{k}_{i + 1}", ["sfx", "--prompt", p, "--duration", str(max(0.5, d)), "--prompt-influence", "0.7"]))
elif que == "amb":
    for k, (d, p) in AMB.items(): tareas.append((k, ["sfx", "--prompt", p, "--duration", str(d), "--loop", "--prompt-influence", "0.45"]))
elif que == "mus":
    sel = sys.argv[2:] or list(MUS)
    for k in sel: d, p = MUS[k]; tareas.append((k, ["music", "--prompt", p, "--duration", str(d), "--instrumental"]))
def hacer(t):
    nombre, args = t; out = f"{OUT}/{nombre}.mp3"
    if os.path.exists(out) and os.path.getsize(out) > 1000: return None
    for intento in range(3):
        r = subprocess.run(["python", S] + args + ["--out", out], capture_output=True, text=True, encoding="utf-8", errors="replace")
        if r.returncode == 0 and os.path.exists(out): return None
    return (nombre, (r.stderr or r.stdout)[-300:])
with ThreadPoolExecutor(3 if que != "mus" else 2) as ex: malos = [m for m in ex.map(hacer, tareas) if m]
print(que, "pedidos", len(tareas), "errores", len(malos))
for m in malos: print("ERR", m)
