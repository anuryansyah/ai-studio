// Jalankan dari folder project. Semua cue mengikuti frame visual pada 30 fps.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const { duration, fps, audio } = JSON.parse(readFileSync('project.json'));
const sr = 48000,
  tau = 2 * Math.PI,
  { sin, exp, min, max } = Math;
const fx = new Float32Array(sr * duration * 2),
  bed = new Float32Array(fx.length);
let seed = 271028;
const noise = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2147483648 - 1;
function cue(frame, len, fn, pan = 0, target = fx) {
  const start = Math.round((frame * sr) / fps);
  for (let j = 0; j < len * sr && (start + j) * 2 < target.length; j++) {
    const t = j / sr,
      u = t / len,
      i = 2 * (start + j),
      v = fn(t, u) * min(1, t * 500, (len - t) * 80);
    const p = typeof pan === 'function' ? pan(u) : pan;
    target[i] += v * Math.sqrt(1 - p);
    target[i + 1] += v * Math.sqrt(1 + p);
  }
}
function air(frame, len, level, from, to, pan, shape, target) {
  let lo = 0,
    base = 0;
  cue(
    frame,
    len,
    (t, u) => {
      const f = from * (to / from) ** u;
      lo += (noise() - lo) * (1 - exp((-tau * f) / sr));
      base += (lo - base) * (1 - exp((-tau * f * 0.21) / sr));
      return (lo - base) * level * shape(u);
    },
    pan,
    target,
  );
}
const arc = (u) => sin(Math.PI * u) ** 2;
function sweep(f, len, level, dir = 1) {
  air(f, len, level, 170, 3100, (u) => dir * (u - 0.5) * 1.35, arc);
  air(f, len, level * 1.4, 720, 76, (u) => dir * (u - 0.5), arc);
  cue(f, len, (t, u) => 0.064 * level * arc(u) * sin(tau * t * (173 - 84 * u) + 0.4 * sin(t * 36)));
}
function ring(f, g, base, len = 0.8) {
  for (const [k, a, d] of [
    [1, 1, 5],
    [1.67, 0.55, 9],
    [2.83, 0.29, 14],
    [4.52, 0.16, 19],
  ])
    cue(
      f,
      len,
      (t) => g * a * exp(-d * t) * sin(tau * base * k * t + 0.22 * sin(t * 64)),
      sin(k * 3) * 0.36,
    );
}
function hit(f, g, b) {
  cue(f, 1.6, (t) => {
    const q = tau * (b * t + 6.8 * (1 - exp(-28 * t)));
    return g * exp(-3.55 * t) * (sin(q) + 0.43 * sin(2 * q) + 0.22 * sin(3 * q));
  });
  air(f, 0.56, g * 0.92, 4200, 88, 0, (u) => exp(-10 * u));
  ring(f, g * 0.13, 683);
}
// Diffuse air and a centred motor. Leave a short vacuum before discharge.
for (const side of [-0.64, 0.64])
  air(
    0,
    15,
    0.115,
    450,
    1650,
    side,
    (u) => min(1, u * 13, (1 - u) * 9) * (0.7 + 0.22 * sin(32 * u)),
    bed,
  );
cue(
  0,
  15,
  (t, u) =>
    0.046 *
    min(1, t * 1.3, (1 - u) * 10) *
    (0.8 + 0.18 * sin(3 * t)) *
    (sin(tau * 49 * t + 0.6 * sin(t * 3)) + 0.5 * sin(tau * 99 * t) + 0.26 * sin(tau * 151 * t)),
  0,
  bed,
);
sweep(2, 1.84, 0.44, -1);
ring(28, 0.042, 812);
sweep(49, 0.66, 0.58);
hit(60, 0.22, 79);
ring(60, 0.09, 1127, 1.25);
cue(82, 0.16, (t) => 0.069 * exp(-28 * t) * sin(tau * t * (792 + 2950 * t)), 0.23);
sweep(94, 0.56, 0.46, -1);
ring(103, 0.044, 1513);
sweep(129, 1.86, 0.97);
sweep(147, 0.87, 0.46, -1);
hit(170, 0.58, 54);
cue(209, 0.62, (t, u) => 0.106 * u * sin(tau * t * (85 + 190 * u * u) + 1.8 * sin(182 * t)));
air(210, 0.62, 0.31, 360, 5800, 0, (u) => u * u);
hit(229, 0.83, 47);
hit(233, 0.34, 69);
air(232, 1.72, 0.92, 3900, 135, 0, (u) => exp(-5 * u));
for (let i = 0; i < 36; i++) {
  const f = 229 + noise() * 1.25 + 55 * (i / 36) ** 1.6,
    pan = noise() * 0.79;
  const freq = 420 + 360 * (1 + noise());
  cue(
    f,
    0.105,
    (t, u) =>
      0.115 * (1 - i / 40) * exp(-6 * u) * sin(tau * freq * t + 4 * sin(t * 3842) + noise() * 0.95),
    pan,
  );
  if (i % 5 === 0) ring(f, 0.029, 1170 + freq, 0.31);
}
sweep(242, 1.63, 0.48, -1);
sweep(280, 1.17, 0.42);
hit(300, 0.31, 61);
ring(309, 0.043, 885, 1.1);
sweep(325, 1.68, 0.22);
sweep(375, 0.88, 0.91);
hit(393, 0.61, 58);
ring(394, 0.094, 548, 1.26);
cue(394, 1.42, (t) => 0.097 * exp(-4 * t) * sin(tau * 258 * t + 3.5 * exp(-9 * t) * sin(2163 * t)));
const run = (args) => execFileSync('ffmpeg', ['-v', 'error', '-n', ...args]);
const stems = [];
for (const [key, data, path] of [
  ['sfx', fx, 'assets/sfx/voltix-motion-v001.wav'],
  ['ambience', bed, 'assets/ambience/voltix-air-v001.wav'],
]) {
  if (!audio[key] || !['hybrid', 'procedural'].includes(audio.mode)) continue;
  execFileSync(
    'ffmpeg',
    [
      '-v',
      'error',
      '-n',
      '-f',
      'f32le',
      '-ar',
      '48000',
      '-ac',
      '2',
      '-i',
      'pipe:0',
      '-af',
      'volume=0.45',
      '-c:a',
      'pcm_s24le',
      path,
    ],
    { input: Buffer.from(data.buffer) },
  );
  stems.push('-i', path);
}
if (stems.length)
  run([
    ...stems,
    '-filter_complex',
    'amix=inputs=' + stems.length / 2 + ':normalize=0,highpass=f=28,afade=t=out:st=14.28:d=0.7',
    '-c:a',
    'pcm_f32le',
    'temp/voltix-raw-v001.wav',
  ]);
if (stems.length)
  run([
    '-i',
    'temp/voltix-raw-v001.wav',
    '-af',
    'acompressor=threshold=0.105:ratio=3:attack=6:release=130:makeup=3.55,alimiter=limit=0.735:level=false:latency=true',
    '-c:a',
    'pcm_s24le',
    audio.mix,
  ]);
