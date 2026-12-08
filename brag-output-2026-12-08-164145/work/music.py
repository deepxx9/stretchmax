"""120 BPM synth-pop bed + in-key SFX for the StretchMax brag. Writes audio.wav (20.0s, 48k stereo)."""
import numpy as np, wave

SR = 48000
DUR = 40.0
N = int(SR * DUR)
BEAT = 0.5
rng = np.random.default_rng(7)

def hz(m): return 440.0 * 2 ** ((m - 69) / 12)
def env(n, a=0.005, r=0.2, sus=0.0):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / r)
    return e

L = np.zeros(N); R = np.zeros(N)
def add(sig, t0, gain=1.0, pan=0.0):
    i = int(t0 * SR)
    if i >= N: return
    s = sig[: N - i] * gain
    L[i:i + len(s)] += s * (1 - max(0, pan))
    R[i:i + len(s)] += s * (1 + min(0, pan))

def lp(x, a):  # one-pole low-pass
    y = np.empty_like(x); acc = 0.0
    for k in range(len(x)):
        acc += a * (x[k] - acc); y[k] = acc
    return y

# ---- instruments ----
def kick():
    n = int(0.35 * SR); t = np.arange(n) / SR
    f = 50 + 90 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)
def clap():
    n = int(0.25 * SR); t = np.arange(n) / SR
    x = rng.standard_normal(n) * (np.exp(-t * 22) + 0.4 * np.exp(-np.maximum(0, t - 0.012) * 30))
    return x - lp(x, 0.08)
def hat():
    n = int(0.06 * SR); t = np.arange(n) / SR
    x = rng.standard_normal(n); x = x - lp(x, 0.5)
    return x * np.exp(-t * 70)
def pluck(m, dur=0.45, bright=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; f = hz(m)
    x = (np.sin(2*np.pi*f*t) + 0.5*bright*np.sin(4*np.pi*f*t) + 0.25*bright*np.sin(6*np.pi*f*t))
    return x * env(n, 0.003, dur / 3)
def pad(ms, dur):
    n = int(dur * SR); t = np.arange(n) / SR
    x = sum(np.sin(2*np.pi*hz(m)*t*(1+d)) for m in ms for d in (-0.003, 0.003))
    e = np.minimum(1, t / 0.08) * np.minimum(1, (dur - t) / 0.15)
    return x * e / (2 * len(ms))
def bass(m, dur):
    n = int(dur * SR); t = np.arange(n) / SR; f = hz(m)
    x = np.sin(2*np.pi*f*t) + 0.3*np.sign(np.sin(2*np.pi*f*t))
    return lp(x * np.minimum(1, t/0.005) * np.exp(-t*3), 0.12)
def whoosh(len_s=0.45):
    n = int(len_s * SR); t = np.arange(n) / SR
    x = rng.standard_normal(n); x = lp(x, 0.06) - lp(x, 0.01)
    return x * (t / len_s) ** 2

# ---- arrangement: Am F C G, one chord per bar ----
chords = [(57, [69, 72, 76]), (53, [65, 69, 72]), (48, [67, 72, 76]), (55, [67, 71, 74])]
for bar in range(20):
    t0 = bar * 2.0
    root, tri = chords[bar % 4]
    last = bar == 19
    add(pad(tri, 2.0 if not last else 2.0), t0, 0.10)
    for b in range(4):
        tb = t0 + b * BEAT
        if not (last and b > 0):
            if bar >= 1 or b in (0, 2): add(kick(), tb, 0.55)
            if bar >= 1 and b in (1, 3): add(clap(), tb, 0.16, 0.1)
        for h in range(2):
            if bar >= 1 and not last: add(hat(), tb + h * 0.25, 0.05 if h else 0.035, -0.3)
        if bar >= 1 and not last:
            add(bass(root - 12 + 12 * (b % 2 == 1 and b == 3), 0.45), tb, 0.22)
    # arp pluck on 8ths from bar 2 on
    if 1 <= bar < 19:
        notes = tri + [tri[1] + 12, tri[2], tri[1], tri[0], tri[2]]
        for k in range(8):
            add(pluck(notes[k % len(notes)], 0.3, 0.6), t0 + k * 0.25, 0.05, 0.35 if k % 2 else -0.35)
# final ringing chord
add(pad([57, 64, 69, 72, 76], 2.0), 38.0, 0.18)
add(pluck(81, 1.6), 34.0, 0.12)

# ---- SFX, all in A minor, on the grid ----
for tt, m in [(0.5, 81), (1.0, 84), (1.5, 88), (2.0, 91), (2.5, 93)]:   # map taps
    add(pluck(m, 0.25, 0.3), tt, 0.10)
for tc in (4.0, 8.0, 12.0, 16.0, 20.0, 24.0, 28.0, 34.0):              # cuts
    add(whoosh(), tc - 0.45, 0.05)
for k, tt in enumerate((4.9, 5.4, 5.9, 6.4)):                          # rows drop in
    add(pluck(76 + [0, 3, 5, 7][k], 0.18, 0.2), tt, 0.06)
add(pluck(88, 0.15, 0.2), 12.5, 0.08)                                  # start hold
for tt in (13.0, 13.5, 14.0):                                          # timer ticks
    add(pluck(93, 0.08, 0.1), tt, 0.04)
for k, m in enumerate((81, 84, 88)):                                   # hold done
    add(pluck(m, 0.5), 14.5 + k * 0.06, 0.07)
for k, tt in enumerate((16.5, 16.62, 17.0, 17.12, 17.5, 17.62)):       # quick-fix tiles
    add(pluck([69, 72, 76, 79, 81, 84][k], 0.2, 0.3), tt, 0.05)
for k, tt in enumerate((20.5, 21.0, 21.5, 22.0)):                      # courses
    add(pluck([72, 76, 79, 84][k], 0.25, 0.3), tt, 0.06)
add(pluck(88, 0.6), 24.6, 0.06); add(pluck(84, 0.4), 25.4, 0.05)       # gun guide
for k, m in enumerate((76, 79, 81, 84, 88)):                           # rank climb
    add(pluck(m, 0.35, 0.5), 29.0 + k * 0.75, 0.09)
add(pluck(93, 0.9), 34.0, 0.08)

# ---- mix: soft clip, fade tail ----
mix = np.stack([L, R], 1)
mix /= np.max(np.abs(mix)) + 1e-9
mix = np.tanh(mix * 1.3) / np.tanh(1.3) * 0.85
fade = np.ones(N); fn = int(0.6 * SR); fade[-fn:] = np.linspace(1, 0, fn)
mix *= fade[:, None]
pcm = (mix * 32767).astype('<i2')
with wave.open('audio.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('ok')
