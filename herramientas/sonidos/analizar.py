import subprocess, numpy as np, glob, os, sys
def pcm(ruta, canales=1):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", ruta, "-ac", str(canales), "-ar", "44100", "-f", "f32le", "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, canales)
def info(ruta):
    x = pcm(ruta)[:, 0]; dur = len(x) / 44100
    env = np.convolve(np.abs(x), np.ones(441) / 441, "same")
    pico = env.max() or 1e-9
    act = np.where(env > pico * 0.06)[0]
    ini = act[0] / 44100 if len(act) else 0; fin = act[-1] / 44100 if len(act) else 0
    rms = 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
    return dur, ini, fin, 20 * np.log10(np.abs(x).max() + 1e-9), rms
if __name__ == "__main__":
    for f in sorted(glob.glob(sys.argv[1])):
        d, i, e, p, r = info(f)
        print(f"{os.path.basename(f):22} dur {d:5.2f}  suena {i:4.2f}-{e:5.2f}  pico {p:6.1f} dB  rms {r:6.1f} dB")
