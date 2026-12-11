import json, os
info = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "info.json"), encoding="utf-8"))
def vid(prefijo):
    v = [x for x in info["argentinas"] if x["name"].startswith(prefijo)]
    if not v: raise SystemExit("falta la voz " + prefijo)
    return v[0]["voice_id"]

