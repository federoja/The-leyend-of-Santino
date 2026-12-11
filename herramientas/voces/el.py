import os, json, sys, urllib.request, urllib.parse
K = os.environ["ELEVENLABS_API_KEY"]
def get(path, **q):
    url = "https://api.elevenlabs.io" + path + ("?" + urllib.parse.urlencode(q) if q else "")
    r = urllib.request.Request(url, headers={"xi-api-key": K})
    return json.load(urllib.request.urlopen(r, timeout=60))
if __name__ == "__main__":
    out = {}
    s = get("/v1/user/subscription")
    out["sub"] = {k: s.get(k) for k in ("tier", "character_count", "character_limit", "next_character_count_reset_unix", "can_use_instant_voice_cloning", "voice_slots_used", "voice_limit")}
    out["models"] = [(m["model_id"], m.get("can_do_text_to_speech")) for m in get("/v1/models")]
    vs = []
    for page in range(3):
        d = get("/v1/shared-voices", language="es", accent="argentine", page_size=100, page=page)
        vs += d.get("voices", [])
        if not d.get("has_more"): break
    out["argentinas"] = [{k: v.get(k) for k in ("voice_id", "public_owner_id", "name", "gender", "age", "accent", "use_case", "descriptive", "cloned_by_count", "free_users_allowed")} | {"desc": (v.get("description") or "")[:140]} for v in vs]
    json.dump(out, open("info.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(json.dumps(out["sub"]), len(out["argentinas"]))
    print([m for m in out["models"] if m[1]])

def post(path, body, q=None, raw=False):
    url = "https://api.elevenlabs.io" + path + ("?" + urllib.parse.urlencode(q) if q else "")
    r = urllib.request.Request(url, data=json.dumps(body).encode(), headers={"xi-api-key": K, "Content-Type": "application/json"}, method="POST")
    try:
        resp = urllib.request.urlopen(r, timeout=180)
    except urllib.error.HTTPError as e:
        raise RuntimeError(f"HTTP {e.code}: {e.read().decode('utf-8','replace')[:400]}")
    return resp.read() if raw else json.load(resp)

def tts(voice_id, texto, salida, modelo="eleven_v4", ajustes=None, idioma="es"):
    body = {"text": texto, "model_id": modelo}
    if idioma: body["language_code"] = idioma
    if ajustes: body["voice_settings"] = ajustes
    audio = post(f"/v1/text-to-speech/{voice_id}", body, {"output_format": "mp3_44100_128"}, raw=True)
    open(salida, "wb").write(audio); return len(audio)

def stt(ruta, idioma="spa"):
    import uuid
    b = uuid.uuid4().hex
    datos = open(ruta, "rb").read()
    partes = []
    for k, v in (("model_id", "scribe_v1"), ("language_code", idioma), ("tag_audio_events", "true")):
        partes.append(f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode())
    partes.append(f'--{b}\r\nContent-Disposition: form-data; name="file"; filename="a.mp3"\r\nContent-Type: audio/mpeg\r\n\r\n'.encode() + datos + b"\r\n")
    partes.append(f"--{b}--\r\n".encode())
    r = urllib.request.Request("https://api.elevenlabs.io/v1/speech-to-text", data=b"".join(partes), headers={"xi-api-key": K, "Content-Type": f"multipart/form-data; boundary={b}"}, method="POST")
    try: return json.load(urllib.request.urlopen(r, timeout=120))
    except urllib.error.HTTPError as e: raise RuntimeError(f"HTTP {e.code}: {e.read().decode('utf-8','replace')[:300]}")
