/* Hear the Difference. Plays 1 sound for 3 ears, in a quiet place or in a crowd.
   typical = the recording as it is
   loss    = every pitch below the hearing level is taken away, what is left grows louder faster (recruitment)
   aids    = the same after the boost of a hearing aid (NAL-R rule). The aid lifts the noise too
   Every sound is played at a comfortable 65 dB, so a fly is louder here than in real life and thunder is softer.
   What is lost stays silent, what is only just heard is played softly. */
(function (w) {
  const FB = [80,100,125,160,200,250,315,400,500,630,800,1000,1250,1600,2000,2500,3150,4000,5000,6300,8000,10000,12500,16000];
  const T0 = [31.5,26.5,22.1,17.9,14.4,11.4,8.6,6.2,4.4,3.0,2.2,2.4,3.5,1.7,-1.3,-4.2,-6.0,-5.4,-1.5,6.0,12.6,13.9,12.3,40.2]; // softest sound a typical ear hears, dB SPL
  const NB = [15,20.3,25.7,31.0,37.5,41.7,44.8,48.8,51.3,51.5,49.5,47.0,44.9,44.9,46.0,45.8,46.9,45.2,38.2,29.0,22.0,19.0,19.1,0]; // a crowd as loud as 1 voice 1 m away, dB above that softest sound
  const TEST = [250,500,1000,2000,4000,8000], SHAPE = [-17,-8,1,-1,-2,-2], TOP = 105, COMFORT = 65, N = 2048, H = 512, half = N / 2 + 1, nb = FB.length;
  const between = (y, f) => { const p = Math.max(0, Math.min(5, Math.log2(f / 250))), i = Math.min(4, Math.floor(p)); return y[i] + (y[i + 1] - y[i]) * (p - i); };
  const boost = (h, f) => { if (Math.max(...h) <= 20 || f > 8200 || f < 100) return 0; const s = h[1] + h[2] + h[3], x = s <= 180 ? .05 * s : 9 + .116 * (s - 180); return Math.max(0, x + .31 * between(h, f) + between(SHAPE, f)); };
  const noisy = n => n !== undefined && n !== null && n < 50;
  /* how far the usual sound of its kind is above (or below) what this ear can pick up in this place, in dB. n = how far a voice 1 m away is above the noise */
  const spare = (s, h, kind, n) => Math.max(...s.usual.map((e, i) => { const f = FB[i + 1], a = e - (kind === 'typical' ? 0 : between(h, f)) + (kind === 'aids' ? boost(h, f) : 0); return noisy(n) ? Math.min(a, e - NB[i + 1] + n) : a; }));
  const aw = f => { const q = f * f; return 20 * Math.log10(12194 ** 2 * q * q / ((q + 20.6 ** 2) * Math.sqrt((q + 107.7 ** 2) * (q + 737.9 ** 2)) * (q + 12194 ** 2))) + 2; };
  const p90 = v => { const a = Float32Array.from(v).sort(); return a.length ? a[Math.floor((a.length - 1) * .9)] : -140; };
  const win = new Float32Array(N); for (let i = 0; i < N; i++) win[i] = Math.sqrt(.5 - .5 * Math.cos(2 * Math.PI * i / N));
  function fft(re, im, inv) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (let len = 2; len <= n; len <<= 1) {
      const a = (inv ? 2 : -2) * Math.PI / len, wr = Math.cos(a), wi = Math.sin(a), h = len >> 1;
      for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let k = 0; k < h; k++) { const p = i + k, q = p + h, xr = re[q] * cr - im[q] * ci, xi = re[q] * ci + im[q] * cr; re[q] = re[p] - xr; im[q] = im[p] - xi; re[p] += xr; im[p] += xi; const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t; } }
    }
    if (inv) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
  }
  /* sound to short pieces, with the power of each pitch band */
  function split(x, sr) {
    const L = x.length, F = Math.ceil((L + N) / H), R = [], M = [], pow = Array.from({ length: nb }, () => new Float32Array(F)), bin = sr / N, at = i => i >= 0 && i < L ? x[i] : 0;
    for (let t = 0; t < F; t++) {
      const re = new Float32Array(N), im = new Float32Array(N), o = t * H - N + H; for (let i = 0; i < N; i++) re[i] = at(o + i) * win[i];
      fft(re, im); R.push(re); M.push(im);
      for (let b = 0; b < nb; b++) { let p = 0; const lo = FB[b] / 2 ** (1 / 6), hi = FB[b] * 2 ** (1 / 6), a = Math.ceil(lo / bin), z = Math.min(half - 1, Math.ceil(hi / bin) - 1); if (z >= a) { for (let k = a; k <= z; k++) p += re[k] * re[k] + im[k] * im[k]; } else { const k = Math.round(FB[b] / bin); p = (re[k] * re[k] + im[k] * im[k]) * (hi - lo) / bin; } pow[b][t] = p * 4 / (N * N); }
    }
    return { R, M, pow, F, L, bin };
  }
  /* pieces back to sound, gain(b, t) in dB for each pitch band */
  function join(q, gain) {
    const { R, M, F, L, bin } = q, out = new Float32Array(L + N), lf = FB.map(Math.log2), idx = new Int16Array(half), pos = new Float32Array(half);
    for (let k = 0; k < half; k++) { const f = Math.log2(Math.max(20, k * bin)); let i = 0; while (i < nb - 2 && f > lf[i + 1]) i++; idx[k] = i; pos[k] = Math.max(0, Math.min(1, (f - lf[i]) / (lf[i + 1] - lf[i]))); }
    for (let t = 0; t < F; t++) {
      const re = Float32Array.from(R[t]), im = Float32Array.from(M[t]); for (let k = 0; k < half; k++) { const i = idx[k], g = 10 ** ((gain(i, t) * (1 - pos[k]) + gain(i + 1, t) * pos[k]) / 20); re[k] *= g; im[k] *= g; if (k > 0 && k < N / 2) { re[N - k] *= g; im[N - k] *= g; } }
      fft(re, im, true); const o = t * H - N + H; for (let i = 0; i < N; i++) { const j = o + i; if (j >= 0 && j < out.length) out[j] += re[i] * win[i] / 2; }
    }
    return out.subarray(0, L);
  }
  /* loudness of each pitch over time, dB above the softest sound a typical ear hears. The ear adds up sound over about a tenth of a second */
  function loud(q, cal, sr) {
    const K = Math.round(.05 * sr / H), E = Array.from({ length: nb }, () => new Float32Array(q.F)), la = new Float32Array(q.F), A = FB.map(f => 10 ** (aw(f) / 10));
    for (let b = 0; b < nb; b++) for (let t = 0; t < q.F; t++) { let u = 0, c = 0; for (let k = -K; k <= K; k++) if (t + k >= 0 && t + k < q.F) { u += q.pow[b][t + k]; c++; } E[b][t] = 10 * Math.log10(u / c + 1e-14) + cal - T0[b]; la[t] += u / c * A[b]; }
    return { E, la };
  }
  /* every pitch of the recording is moved to the usual loudness of its kind, so the page and the chart agree */
  function shift(s, E, la) {
    let top = 0; for (const v of la) top = Math.max(top, v); const act = [...la.keys()].filter(t => la[t] > top / 1000), m = FB.map((f, b) => b && b < nb - 1 ? Math.max(-15, Math.min(15, s.usual[b - 1] - p90(act.map(t => E[b][t])))) : 0); m[0] = m[1]; m[nb - 1] = m[nb - 2]; return m;
  }
  /* x samples, sr sample rate, s the sound (cal = dB SPL of a mean square of 1, dBA, usual), h 6 hearing levels, kind, n and crowd samples for a noisy place */
  function process(x, sr, s, h, kind, n, crowd) {
    const on = noisy(n), lost = spare(s, h, kind, n) < 0, L = x.length; if (!on && kind === 'typical') return x; if (!on && lost) return new Float32Array(L);
    let q = split(x, sr); const a = loud(q, s.cal, sr), move = shift(s, a.E, a.la); let lift = COMFORT - s.dBA, vol = 1, y = x, E = a.E;
    if (on) {
      const c = new Float32Array(L); for (let i = 0; i < L; i++) c[i] = crowd[i % crowd.length]; const z = split(c, sr), g = FB.map((f, b) => { let u = 0; for (const v of z.pow[b]) u += v; return Math.max(-120, Math.min(80, NB[b] - n + T0[b] - move[b] - (10 * Math.log10(u / z.F + 1e-14) + s.cal))); });
      /* the crowd was recorded between 160 and 6,300 Hz */
      for (let b = 0; b < nb; b++) { if (FB[b] < 160) g[b] = Math.min(g[b], g[FB.indexOf(160)]); if (FB[b] > 6300) g[b] = Math.min(g[b], g[FB.indexOf(6300)]); }
      const noise = join(z, b => g[b]); y = new Float32Array(L); for (let i = 0; i < L; i++) y[i] = noise[i] + (lost && kind !== 'typical' ? 0 : x[i]);
      const all = 10 * Math.log10(10 ** (s.dBA / 10) + 10 ** ((60 - n) / 10)); lift = COMFORT - all; vol = 10 ** ((s.dBA - all) / 20); if (kind === 'typical') return y.map(v => v * vol); q = split(y, sr); E = loud(q, s.cal, sr).E;
    }
    const aid = kind === 'aids', G = Array.from({ length: nb }, () => new Float32Array(q.F));
    for (let b = 0; b < nb; b++) {
      const loss = Math.min(95, between(h, FB[b])), add = aid ? boost(h, FB[b]) : 0;
      for (let t = 0; t < q.F; t++) { const e = E[b][t] + move[b], left = (e + add - loss) * TOP / (TOP - loss), r = left / e; G[b][t] = e <= 0 || left <= 0 || e + lift <= 0 ? -90 : r >= 1 ? 0 : Math.max(-90, (e + lift) * (r + .3 * (1 - r) * Math.min(1, left / 4) - 1)); }
    }
    const o = join(q, (b, t) => G[b][t]); return vol === 1 ? o : o.map(v => v * vol);
  }
  /* picture of the sound for this ear, 24 pitches x 72 moments, dB above the limit. -99 = nobody hears it, below 0 = lost for this ear */
  function picture(x, sr, s, h, kind, n, cols = 72) {
    const q = split(x, sr), a = loud(q, s.cal, sr), move = shift(s, a.E, a.la), out = [];
    for (let b = 1; b < nb - 1; b++) { const row = [], f = FB[b], lim = (kind === 'typical' ? 0 : between(h, f)) - (kind === 'aids' ? boost(h, f) : 0), fl = noisy(n) ? NB[b] - n : -99; for (let c = 0; c < cols; c++) { const e = a.E[b][Math.min(q.F - 1, Math.round(2 + (c + .5) / cols * (x.length / H)))] + move[b]; row.push(e < 0 ? -99 : e - Math.max(lim, fl)); } out.push(row); }
    return out;
  }
  let ctx, now = null; const cache = {};
  const context = () => ctx || (ctx = new (w.AudioContext || w.webkitAudioContext)());
  async function file(f) { if (!cache[f]) cache[f] = fetch('sounds/' + f + '.mp3').then(r => r.arrayBuffer()).then(b => new Promise((ok, no) => context().decodeAudioData(b, ok, no))); return cache[f]; }
  const raw = s => file(s.file);
  async function version(s, h, kind, n) {
    const b = await raw(s); if (kind === 'typical' && !noisy(n)) return b; const key = [s.file, kind, kind === 'typical' ? '' : h.join(), noisy(n) ? n : ''].join('|'); if (cache[key]) return cache[key];
    const crowd = noisy(n) ? (await file('crowd')).getChannelData(0) : null, y = process(b.getChannelData(0), b.sampleRate, s, h, kind, n, crowd), o = context().createBuffer(1, y.length, b.sampleRate); let top = 0; for (const v of y) top = Math.max(top, Math.abs(v)); o.copyToChannel(top > .98 ? Float32Array.from(y, v => v * .98 / top) : Float32Array.from(y), 0); return cache[key] = o;
  }
  function stop() { if (now) { const n = now; now = null; try { n.src.stop(); } catch (e) { } n.end(); } }
  async function play(s, h, kind, on, end, n) {
    stop(); const c = context(); if (c.state === 'suspended') await c.resume(); const b = await version(s, h, kind, n); stop();
    const src = c.createBufferSource(); src.buffer = b; src.connect(c.destination); const me = now = { src, end }; src.onended = () => { if (now === me) { now = null; end(); } }; src.start(); on(b.duration);
  }
  w.Hear = { process, picture, spare, play, stop, raw, version, between, boost, FB, T0, NB, TEST, places: { 'Quiet room': 99, 'Office': 13, 'TV on': 7.6, 'Restaurant': 5, 'Party': -2, 'Metro': -8 }, levels: { 'Mild': [20,20,25,35,45,55], 'Moderate': [35,35,40,50,60,70], 'Moderately severe': [55,55,55,65,75,85], 'Severe': [65,70,75,80,80,80], 'Profound': [75,80,85,90,100,100], 'In your 60s': [10,10,15,15,30,45], 'In your 70s': [15,15,15,25,40,60], 'At 80 and over': [25,25,30,40,60,75] } };
})(window);
