// Efekt sesleri: hepsi Web Audio ile kodda üretilir, dosya ve lisans yok.
// Seçimler: 02.12.2026, Sezai (Word Flux · Ses seçimi sayfası).
let C = null, duzey = 0.8;
const ac = () => (C ||= new (window.AudioContext || window.webkitAudioContext)());
export function sesAyarla(efekt, kapali) { duzey = kapali ? 0 : efekt / 100; }
export function sesAc() { try { ac().resume(); } catch {} }

function ton(f, d, { t = 0, tip = 'sine', v = .2, a = .005, kay = null } = {}) {
  if (!duzey) return;
  const c = ac(), o = c.createOscillator(), g = c.createGain(), s = c.currentTime + t;
  o.type = tip; o.frequency.setValueAtTime(f, s); if (kay) o.frequency.exponentialRampToValueAtTime(kay, s + d);
  g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v * duzey, s + a); g.gain.exponentialRampToValueAtTime(.0001, s + d);
  o.connect(g); g.connect(c.destination); o.start(s); o.stop(s + d + .02);
}
function gurultu(d, { t = 0, f = 1500, q = 1, v = .2, tip = 'bandpass', kay = null } = {}) {
  if (!duzey) return;
  const c = ac(), b = c.createBuffer(1, Math.ceil(c.sampleRate * d), c.sampleRate), x = b.getChannelData(0);
  for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1;
  const n = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(), s = c.currentTime + t;
  n.buffer = b; fl.type = tip; fl.frequency.setValueAtTime(f, s); if (kay) fl.frequency.exponentialRampToValueAtTime(kay, s + d); fl.Q.value = q;
  g.gain.setValueAtTime(v * duzey, s); g.gain.exponentialRampToValueAtTime(.0001, s + d);
  n.connect(fl); fl.connect(g); g.connect(c.destination); n.start(s);
}
const marimba = (f, t = 0, v = .25) => { ton(f, .45, { t, v }); ton(f * 4, .08, { t, v: v * .25 }); };
const can = (f, t = 0, v = .18, d = 1.1) => { ton(f, d, { t, v }); ton(f * 2.76, d * .5, { t, v: v * .35 }); ton(f * 5.4, d * .25, { t, v: v * .15 }); };
const N = n => 440 * 2 ** ((n - 69) / 12);

export const SES = {
  harf: () => ton(620, .05, { kay: 900, v: .14 }),                         // A · yumuşak pop
  sil: () => gurultu(.03, { f: 1200, q: 4, v: .35 }),                       // B · kalın ahşap tık
  kare: (durum, t) => durum === 'dogru' ? can(N(84), t, .14, .6)            // A · duruma göre ton
    : durum === 'var' ? marimba(N(76), t, .2) : ton(N(60), .12, { t, tip: 'triangle', v: .12 }),
  gecersiz: () => ton(240, .16, { kay: 150, v: .22 }),                     // A · yumuşak bonk
  ipucu: () => [88, 91, 95, 100].forEach((n, i) => can(N(n), i * .06, .07, .5)), // A · parıltı
  dugme: () => ton(400, .08, { kay: 700, v: .12 }),                         // A · hava kabarcığı
  kazanma: () => [72, 76, 79, 84].forEach((n, i) => marimba(N(n), i * .11, .26)), // A · marimba arpeji
  kaybetme: () => { marimba(N(67), 0, .2); marimba(N(64), .22, .18); marimba(N(60), .44, .16); }, // A · alçalan
  // Maraton: 5'lik döngü. 1–4 birer basamak yükselir, 5'in katında fanfar ve alev büyür.
  seri: n => {
    if (n % 5 === 0) { [72, 76, 79, 84].forEach((x, i) => marimba(N(x), i * .07, .24)); can(N(91), .3, .1, .9); gurultu(.3, { f: 600, kay: 3500, q: 1.5, v: .12 }); return; }
    const k = [72, 74, 76, 79][(n % 5) - 1]; [k, k + 4, k + 7].forEach((x, i) => marimba(N(x), i * .08, .22));
  },
  rekor: () => { [72, 76, 79].forEach((n, i) => marimba(N(n), i * .1, .26)); [72, 76, 79, 84].forEach(n => can(N(n), .36, .08, 1.3)); }, // A · fanfar
};

// Müzik · A "Gece esintisi" (02.12.2026, Sezai). 76 vuruş, 8 ölçülük döngü, kodla üretilir.
// Yalnız karşılama ve menülerde çalar, oyuna geçince 1,5 sn'de kısılır.
let mGain = null, mZaman = null, mAdim = 0, mSonraki = 0, mDuzey = 0.3, mCaliyor = false;
const AKOR = [[60,64,67,71],[57,60,64,67],[53,57,60,64],[55,59,62,67],[60,64,67,71],[57,60,64,67],[53,57,60,64],[55,59,62,65]];
const EZGI = [0, null, null, 2, null, null, 1, null, 3, null, null, 2, null, 1, null, null];
function mNota(n, s, d, { tip = 'sine', v = .1, a = .01, r = null } = {}) {
  const c = ac(), o = c.createOscillator(), g = c.createGain(); o.type = tip; o.frequency.value = N(n); const son = s + d + (r ?? d * .5);
  g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + a); g.gain.exponentialRampToValueAtTime(.0001, son);
  o.connect(g); g.connect(mGain); o.start(s); o.stop(son + .05);
}
function mAdimCal(i, a, s, d) {
  if (i === 0) { a.forEach(n => { mNota(n, s, d * 16, { tip: 'triangle', v: .035, a: .6, r: 1.2 }); mNota(n + .07, s, d * 16, { v: .021, a: .8, r: 1.2 }); }); mNota(a[0] - 12, s, d * 6, { v: .09, a: .02, r: .2 }); }
  if (i === 8) mNota(a[0] - 12, s, d * 6, { v: .06, a: .02, r: .2 });
  const m = EZGI[i]; if (m !== null) { mNota(a[m] + 12, s, .5, { v: .06, r: .4 }); mNota(a[m] + 36, s, .06, { v: .012, r: .05 }); }
}
function mZamanla() {
  const c = ac(), d = 60 / 76 / 4;
  while (mSonraki < c.currentTime + .25) { mAdimCal(mAdim % 16, AKOR[Math.floor(mAdim / 16) % 8], mSonraki, d); mSonraki += d; mAdim++; }
}
export function muzikAyarla(v, kapali) {
  mDuzey = kapali ? 0 : v / 100;
  if (mGain && mCaliyor) mGain.gain.setTargetAtTime(mDuzey * .6, ac().currentTime, .2);
}
export function muzikBaslat() {
  if (mCaliyor || !mDuzey) return;
  const c = ac(); if (c.state !== 'running') return;
  if (!mGain) { mGain = c.createGain(); mGain.gain.value = 0; mGain.connect(c.destination); }
  mCaliyor = true; mAdim = 0; mSonraki = c.currentTime + .1;
  mGain.gain.cancelScheduledValues(c.currentTime); mGain.gain.setValueAtTime(mGain.gain.value, c.currentTime);
  mGain.gain.linearRampToValueAtTime(mDuzey * .6, c.currentTime + 2);
  clearInterval(mZaman); mZaman = setInterval(mZamanla, 50); mZamanla();
}
export function muzikDurdur() {
  if (!mCaliyor) return;
  const c = ac(); mCaliyor = false;
  mGain.gain.cancelScheduledValues(c.currentTime); mGain.gain.setValueAtTime(mGain.gain.value, c.currentTime);
  mGain.gain.linearRampToValueAtTime(0, c.currentTime + 1.5);
  setTimeout(() => { if (!mCaliyor) clearInterval(mZaman); }, 1600);
}
