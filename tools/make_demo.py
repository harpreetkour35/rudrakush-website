# Builds the home page demo: the six preview basslines, 4 bars each, with the groove lab's drums at 127 BPM.
# Run from the site folder: python3 tools/make_demo.py  (needs numpy, scipy, ffmpeg). Also writes peaks.js.
import json, subprocess, numpy as np
from scipy.signal import butter, sosfilt
SR = 44100; BPM = 127; STEP = 60 / BPM / 4; BAR = STEP * 16
ORDER = ['immersive', 'crisp', 'throbbing', 'mesmeric', 'dissonant', 'vein']
NAME = 'afterhour-vol-1-six-demo'
at = lambda t: int(round(t * SR))
def read(p):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).reshape(-1, 2).astype(np.float64)
N = at(BAR * 4 * len(ORDER)); bass = np.zeros((N, 2)); drums = np.zeros((N, 2)); duck = np.ones(N)
rng = np.random.default_rng(5)
def add(buf, t, x):
    i = at(t); n = min(len(x), N - i)
    if n > 0: buf[i:i + n] += x[:n]
def hat(f, v, dec):
    n = at(dec * 1.3); e = np.exp(-np.arange(n) / SR / (dec / 6.9))
    x = sosfilt(butter(2, f, 'high', fs=SR, output='sos'), rng.uniform(-1, 1, n)) * e * v
    return np.stack([x, x], 1)
kick, snare = read('loops/kick.wav'), read('loops/snare.wav')
for k, name in enumerate(ORDER):
    a, b = at(k * 4 * BAR), at((k + 1) * 4 * BAR); x = read(f'loops/afterhours/{name}.mp3')[:b - a].copy()
    assert len(x) == b - a, name
    f = at(.004); x[:f] *= np.linspace(0, 1, f)[:, None]; x[-f:] *= np.linspace(1, 0, f)[:, None]
    bass[a:b] += x
for s in range(16 * 4 * len(ORDER)):
    t, q, bar = s * STEP, s % 16, s // 16
    last = bar % 4 == 3
    gap = last and q >= 12 and bar < 4 * len(ORDER) - 1   # the kick rests for one beat before each new bassline
    if q % 4 == 0 and not gap:
        add(drums, t, kick); i = at(t); n = min(at(.17), N - i); duck[i:i + n] = np.minimum(duck[i:i + n], np.linspace(.6, 1, n))
    if bar >= 1: add(drums, t, hat(8500, [.035, .08, .16, .09][s % 4], .035))
    if bar >= 2 and s % 4 == 2: add(drums, t, hat(6500, .2, .15))
    if bar >= 2 and s % 8 == 4: add(drums, t, snare)
    if gap and q in (14, 15): add(drums, t, snare * (.5 if q == 14 else .75))
mix = bass * duck[:, None] * .8 + drums * .8
f = at(.35); mix[-f:] *= np.linspace(1, 0, f)[:, None] ** 1.5
mix = np.tanh(mix * 1.75) * .9
raw = mix.astype(np.float32).tobytes()
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', 'alimiter=limit=0.88:level=0', '-b:a', '160k', f'audio/{NAME}.mp3'], input=raw, check=True)
m = read(f'audio/{NAME}.mp3')[:N]; rms = np.array([np.sqrt((c ** 2).mean()) for c in np.array_split(m, 120)])
open('peaks.js', 'w').write('window.PEAKS=' + json.dumps({NAME: [int(v) for v in np.round(100 * (rms / rms.max()) ** 1.6)]}, separators=(',', ':')) + ';\n')
print(len(m) / SR, 'peak', abs(m).max())
