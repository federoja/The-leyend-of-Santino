# transcribe los audios del juego y marca los que no se parecen al texto pedido
import sys, json, re, difflib
from concurrent.futures import ThreadPoolExecutor
sys.argv = sys.argv[:1] + sys.argv[1:]; sys.path.insert(0, ".")
import el
R = "C:/Users/Fede/Claude Code/probando celu"
M = json.load(open(R + "/voces_fuente/manifiesto.json", encoding="utf-8"))
solo_chicos = "--todos" not in sys.argv
norm = lambda s: re.sub(r"\[[^\]]*\]", " ", s.lower())
pal = lambda s: re.findall(r"[a-záéíóúñü0-9]+", norm(s).replace("á","a").replace("é","e").replace("í","i").replace("ó","o").replace("ú","u"))
def uno(t):
    try: r = el.stt(f"{R}/juego/voces/{t['archivo']}")["text"]
    except Exception as e: return (t, 0, "ERR " + str(e)[:80])
    return (t, difflib.SequenceMatcher(None, pal(t["texto"]), pal(r)).ratio(), r)
lista = [t for t in M if t["chico"] or not solo_chicos]
with ThreadPoolExecutor(4) as ex: res = list(ex.map(uno, lista))
res.sort(key=lambda x: x[1])
malos = [x for x in res if x[1] < 0.8]
json.dump([{"archivo": t["archivo"], "quien": t["lineas"][0]["quien"], "texto": t["texto"], "oido": o, "parecido": round(s, 2)} for t, s, o in malos], open("malos.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("revisados", len(res), "dudosos", len(malos))
for t, s, o in malos[:40]: print(f"{s:.2f} {t['lineas'][0]['quien']} | {t['texto']} | OÍDO: {o}")
