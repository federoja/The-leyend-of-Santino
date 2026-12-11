import sys, subprocess, numpy as np
def f0(ruta):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", ruta, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], capture_output=True).stdout
    x = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
    N = 640; out = []
    for i in range(0, len(x) - N, 320):
        w = x[i:i + N] * np.hanning(N)
        if np.sqrt(np.mean(w ** 2)) < 0.02: continue
        c = np.correlate(w, w, "full")[N - 1:]
        lo, hi = 16000 // 600, 16000 // 70
        k = lo + np.argmax(c[lo:hi])
        if c[k] > 0.45 * c[0]: out.append(16000 / k)
    return np.median(out) if out else 0
if __name__ == "__main__":
  for r in sys.argv[1:]: print(f"{r.split('/')[-1]:32} {f0(r):6.0f} Hz")
