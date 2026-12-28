import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
const rate = 48000,
  n = rate * 30,
  pi = Math.PI * 2,
  { sin, exp, min, max } = Math;
let seed = 49321;
const noise = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2147483648 - 1;
const music = new Float32Array(n * 2),
  rail = new Float32Array(n * 2),
  touch = new Float32Array(n * 2);
function layer(arr, start, len, pan, fn) {
  for (let i = 0; i < rate * len; i++) {
    const j = Math.round(start * rate) + i;
    if (j >= n) break;
    const v = fn(i / rate) * min(1, i / 150, (len * rate - i) / 1300);
    arr[j * 2] += v * Math.sqrt(1 - pan);
    arr[j * 2 + 1] += v * Math.sqrt(1 + pan);
  }
}
// Original cue. Slightly detuned strings and individually damped partials.
for (const [start, key, amp] of [
  [0.18, 49, 0.52],
  [0.25, 56, 0.37],
  [0.52, 65, 0.63],
  [1.48, 68, 0.45],
  [2.26, 63, 0.55],
  [3.55, 46, 0.51],
  [3.69, 56, 0.35],
  [4.26, 61, 0.53],
  [5.19, 65, 0.58],
  [5.8, 63, 0.42],
  [6.65, 42, 0.54],
  [6.74, 53, 0.39],
  [7.41, 60, 0.41],
  [8.23, 61, 0.47],
  [9.09, 49, 0.65],
  [9.16, 56, 0.44],
  [9.26, 65, 0.65],
  [9.78, 72, 0.54],
  [10.5, 68, 0.74],
  [11.26, 63, 0.47],
  [11.98, 44, 0.66],
  [12.06, 54, 0.4],
  [12.2, 61, 0.51],
  [12.85, 65, 0.54],
  [13.66, 70, 0.65],
  [14.61, 68, 0.46],
  [15.18, 49, 0.39],
  [15.42, 60, 0.27],
  [24.86, 65, 0.52],
]) {
  const hz = 440 * 2 ** ((key - 69) / 12);
  for (const side of [-1, 1]) {
    const pan = start > 20 ? 0.22 + side * 0.12 : side * (start > 9 ? 0.51 : 0.26);
    layer(music, start, 5, pan, (t) => {
      let v = 0;
      for (let k = 1; k <= 7; k++)
        v +=
          (sin(pi * t * hz * k * (1 + 0.00017 * k * k + side * 0.00094) + k * 0.13) *
            exp(-t * (0.79 + 0.38 * k + hz / 1400))) /
          k ** 1.82;
      return amp * 0.132 * ((1 - exp(-t * 155)) * v + noise() * 0.052 * exp(-t * 48));
    });
  }
}
for (let i = 0; i < 2; i++) {
  let smooth = 0;
  for (let j = 0; j < n; j++) {
    const t = j / rate,
      k = j * 2 + i;
    for (const d of [2191, 4094, 7133])
      if (j > d) music[k] += 0.179 * music[k - 2 * d + (d === 4094 ? 1 - 2 * i : 0)];
    if (t >= 18 && t < 24.86) {
      smooth = 0;
      music[k] = 0;
      continue;
    }
    const fog = t >= 24.86 ? 0 : min(1, max(0, (t - 15) / 3));
    smooth += (music[k] - smooth) * (0.6 - 0.586 * fog);
    music[k] = smooth * (t > 20 ? min(1, max(0, (28.74 - t) / 1.8)) : 1 - fog);
  }
}
for (const side of [-1, 1]) {
  let l = 0,
    m = 0,
    air = 0;
  layer(rail, 0, 30, side * 0.61, (t) => {
    const tunnel = max(0, min(1, (t - 15) * 0.75, (19.45 - t) * 1.2));
    const z = noise();
    l += (z - l) * 0.019;
    m += (z - m) * 0.002;
    air += (z - air) * 0.232;
    const wheels = (t + 0.01 * sin(2 * t) + 0.012 * side) % 0.92;
    const beat = exp(-wheels * 24) + 0.7 * exp(-Math.abs(wheels - 0.174) * 33);
    return (
      (0.35 + 0.21 * tunnel + 0.043 * sin(3 * t)) * l +
      0.34 * m +
      air * (0.018 + 0.068 * beat) +
      beat * 0.027 * sin(pi * 131 * t) +
      0.012 * sin(pi * 59 * t + 0.4 * sin(t * 3)) +
      0.005 * sin(pi * 176 * t + 0.2 * side) +
      tunnel * (0.031 * sin(pi * 44 * t) + 0.008 * sin(pi * 347 * t) + 0.031 * air)
    );
  });
}
for (const [s, len, a, p] of [
  [2.75, 0.51, 0.1, 0.45],
  [3.12, 0.24, 0.08, 0],
  [3.7, 0.54, 0.07, 0.3],
  [5.36, 0.58, 0.12, 0],
  [6.2, 0.91, 0.063, -0.36],
  [7.52, 0.59, 0.089, 0.4],
  [8.23, 0.42, 0.07, 0.39],
  [10.77, 1.55, 0.11, 0.29],
  [12.32, 0.5, 0.107, 0.1],
  [13, 0.86, 0.074, 0],
  [22.62, 0.81, 0.084, -0.28],
  [23.24, 0.42, 0.12, 0.24],
  [24.11, 0.87, 0.08, 0],
  [26.34, 0.56, 0.057, 0.18],
  [27.34, 0.62, 0.119, -0.16],
  [28, 0.52, 0.06, -0.16],
]) {
  let b = 0;
  layer(touch, s, len, p, (t) => {
    b += (noise() - b) * 0.15;
    return a * b * sin((Math.PI * t) / len) ** 2 * (0.68 + 0.32 * sin(27 * t));
  });
}
for (const s of [5.94, 7.89, 23.29, 28.46])
  layer(
    touch,
    s,
    0.13,
    0.18,
    (t) => 0.051 * exp(-54 * t) * (sin(pi * 1262 * t) + 0.41 * sin(pi * 2193 * t) + noise()),
  );
const paths = [];
for (const [type, data] of [
  ['music/piano-v002', music],
  ['ambience/rail', rail],
  ['sfx/contact', touch],
]) {
  const file = 'assets/' + type + '.wav';
  if (existsSync(file)) {
    paths.push('-i', file);
    continue;
  }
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
      '-c:a',
      'pcm_s24le',
      file,
    ],
    { input: Buffer.from(data.buffer) },
  );
  paths.push('-i', file);
}
execFileSync('ffmpeg', [
  '-v',
  'error',
  '-n',
  ...paths,
  '-filter_complex',
  'amix=inputs=3:normalize=0,highpass=f=29,volume=2.25,alimiter=limit=0.74:level=false:latency=true',
  '-c:a',
  'pcm_s24le',
  'assets/sfx/earbud-mix-v002.wav',
]);
