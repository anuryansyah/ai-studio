import React, { useLayoutEffect, useRef, useState } from 'react';
import { useCurrentFrame, useVideoConfig, delayRender, continueRender, cancelRender } from 'remotion';
// @ts-ignore Webpack asset URL
import location from '../../../assets/presets/Cinematic-2D/environments/Waktu.png';

const { sin, cos, PI, exp } = Math;
const smooth = (x: number) => {
  x = Math.max(0, Math.min(1, x));
  return x * x * (3 - 2 * x);
};
const surface = () => {
  const el = document.createElement('canvas');
  el.width = 1108;
  el.height = 1882;
  return el.getContext('2d', { willReadFrequently: true })!;
};
function prepare(img: HTMLImageElement) {
  const b = surface(),
    leaf = surface();
  b.imageSmoothingQuality = 'high';
  b.drawImage(img, 559, 0, 554, 941, 0, 0, 1108, 1882);
  // Remove the painted streak and rings, retaining material either side.
  for (const [x, y, w, h, dx] of [
    [551, 340, 14, 228, -16],
    [554, 610, 9, 315, -10],
    [558, 1472, 9, 177, 11],
    [474, 1650, 181, 40, 0],
  ]) {
    b.drawImage(b.canvas, x + dx, y + (dx ? 0 : 41), w, h, x, y, w, h);
  }
  const a = b.getImageData(0, 0, 1108, 780),
    d = a.data;
  for (let y = 0; y < 780; y++)
    for (let x = 0; x < 1108; x++) {
      const i = 4 * (y * 1108 + x),
        r = d[i],
        g = d[i + 1],
        v = d[i + 2];
      const top = y < 218 + x * 0.015 || (x > 1055 && y < 231 + (x - 1055) * 0.81);
      const open =
        (y > 487 && x > 110 && x < 868 && y < 726) ||
        (x > 922 && y > 351 && y < 633 && g > 148 && v > 215);
      if (top || open) {
        if ((v > 178 && v > g + 5) || (v > 195 && g > 183 && r > 133)) d[i + 3] = 0;
      }
    }
  b.putImageData(a, 0, 0);
  leaf.drawImage(b.canvas, 0, 0, 610, 217, 0, 0, 610, 217);
  b.clearRect(0, 0, 610, 217);
  return { base: b.canvas, leaf: leaf.canvas };
}
let layers: ReturnType<typeof prepare> | undefined;
function paint(c: CanvasRenderingContext2D, t: number, { base, leaf }: ReturnType<typeof prepare>) {
  const S = (a: number, b: number) => smooth((t - a) / (b - a));
  const morning = 1 - S(1, 7),
    gold = S(8, 13) * (1 - S(13.6, 17.6)),
    blue = S(14, 18),
    night = S(17, 21),
    lamp = S(18.08, 19.27);
  const wind = (1 + gold * 0.9) * (sin(t * 1.9) + 0.46 * sin(4.5 * t + 0.6));
  const lift = S(21.96, 23.91),
    breath = sin(t * 1.57 + 0.35 * sin(t)) + 0.17 * sin(t * 3.2);
  const box = (color: string | CanvasGradient, x = 0, y = 0, w = 1108, h = 1882) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  const poly = (p: string, col: string | CanvasGradient) => {
    c.fillStyle = col;
    c.fill(new Path2D(p));
  };
  const clip = (p: string, draw: () => void) => {
    c.save();
    c.clip(new Path2D(p));
    draw();
    c.restore();
  };
  const blend = (mode: GlobalCompositeOperation, a: number, draw: () => void) => {
    if (a <= 0) return;
    c.save();
    c.globalCompositeOperation = mode;
    c.globalAlpha = Math.min(1, a);
    draw();
    c.restore();
  };
  const glow = (
    x: number,
    y: number,
    w: number,
    h: number,
    color: string,
    alpha: number,
    mode: GlobalCompositeOperation = 'screen',
  ) => {
    blend(mode, alpha, () => {
      c.translate(x, y);
      c.scale(w, h);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, color);
      g.addColorStop(1, 'transparent');
      box(g, -1, -1, 2, 2);
    });
  };
  const oval = (x: number, y: number, w: number, h: number, col: string) => {
    c.fillStyle = col;
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, 2 * PI);
    c.fill();
  };
  const pivot = (x: number, y: number, rot: number, dx: number, dy: number, draw: () => void) => {
    c.save();
    c.translate(x + dx, y + dy);
    c.rotate(rot);
    c.translate(-x, -y);
    draw();
    c.restore();
  };
  const gradient = (a: string, b: string, y: number, h: number) => {
    const g = c.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, a);
    g.addColorStop(1, b);
    return g;
  };
  c.setTransform(1.023, 0, 0, 1.023, -27, -3);
  box('#123f55', 0, -19, 1108, 1920);
  box(gradient('#1aaafa', '#9de9ff', -19, 780), 0, -19, 1108, 810);
  blend('source-over', morning, () => box(gradient('#92deeb', '#fff7c5', 0, 650)));
  blend('source-over', gold, () => box(gradient('#dc7662', '#ffda77', 0, 580)));
  blend('source-over', blue, () => box(gradient('#164891', '#f89a75', 0, 770)));
  blend('source-over', night, () => box(gradient('#03162f', '#0a5590', 0, 770)));
  // Cloud banks, two speeds, lit edges.
  for (let i = 0; i < 5; i++) {
    c.save();
    c.translate([585, -450, 125, -620, 888][i] + t * (i < 2 ? 21 : 12), [192, 124, 609, 565, 525][i]);
    c.scale(i < 2 ? 1 : 0.72, 0.85 + 0.12 * sin(i + t * 0.35));
    blend('source-over', 0.9 - 0.56 * night, () => {
      poly(
        'M0 0L86 -13 125 -11 154 -33 203 -48 252 -26 282 -61 310 -63 298 -86 335 -133 397 -159 440 -130 455 -129 479 -75 540 -87 610 -32 724 0 464 12 275 5 120 13Z',
        '#fff6ec',
      );
      poly(
        'M73 3L161 -13 194 -31 260 -15 318 -46 361 -46 409 -114 457 -105 472 -62 504 -63 604 -15 677 -3 421 10 282 2 117 13Z',
        '#a1d7f9',
      );
    });
    c.restore();
  }
  blend('source-over', blue * 0.8, () =>
    box(gradient('#022357', '#467cbb', 0, 670), 0, -20, 1108, 780),
  );
  blend('multiply', night, () => box('#3471a5', 0, -20, 1108, 780));
  c.drawImage(base, 0, 0);
  // Branch anchored above left corner, separate outer fan.
  pivot(81, -15, 0.009 * wind, 0, 0, () => {
    clip('M0 -30H310L390 186V220H0Z', () => c.drawImage(leaf, 0, -4, 1108, 1914));
  });
  pivot(311, 0, 0.015 * sin(t * 2.1) + wind * 0.008, 0, 0, () =>
    clip('M300 -30H650V221H375Z', () => c.drawImage(leaf, 0, -5, 1108, 1925)),
  );
  // Additional loose leaves along the edges of the canopy.
  for (const [x, y, s, r] of [
    [208, 124, 0.85, -0.4],
    [445, 79, 0.74, 0.35],
    [530, 41, 0.62, -0.18],
    [251, 499, 0.81, -0.35],
    [174, 607, 0.88, 0.6],
    [125, 705, 0.58, -0.8],
  ]) {
    pivot(x, y, r + 0.046 * wind + 0.035 * sin(x + t * 2.7), 0, 0, () => {
      c.translate(x, y);
      c.scale(s, s);
      poly('M0 0L55 33 85 102 36 76Z', '#11371e');
      poly('M0 0L55 33 85 102 55 58Z', '#315b1e');
      poly('M36 76L55 58 85 102Z', '#204219');
    });
  }
  // Torso anchored at waist, neck bridges jaw and collar.
  const up = breath * 2.2 + lift * 6;
  const body =
    'M180 1052L219 943 278 916 402 924 446 943 481 1065 458 1090 416 1074 414 1099 356 1100 340 1137 283 1137 243 1100 252 1065 217 1050 207 1077Z';
  c.save();
  c.translate(0, 1138);
  c.scale(1, 1 + up / 210);
  c.translate(0, -1138);
  clip(body, () => c.drawImage(base, 0, 0));
  c.restore();
  // Clean plate under the moving hair.
  clip(
    'M216 785H319L319 769 372 777 413 801 454 846 412 911 400 923 368 953 319 956 278 917 209 914Z',
    () => {
      c.drawImage(base, 578, 792, 100, 120, 205, 785, 254, 190);
    },
  );
  // Collar overlaps both sides of the neck, with the jaw shadow following pitch.
  pivot(343, 990, 0, 0, -up * 0.65, () => {
    poly('M270 925L299 919 322 967 316 1008 287 958Z', '#072631');
    poly('M270 925L294 913 315 951 288 943Z', '#14626a');
    poly('M271 924L294 913 286 921Z', '#48c7c7');
    poly('M361 982L372 919 398 924 389 962 362 1003Z', '#08333b');
    poly('M309 928L317 991 342 1004 360 995 373 928Z', '#a85129');
    poly('M322 943L340 988 358 996 369 937Z', '#eb9249');
    poly(`M309 927L314 960 348 ${995-20*lift} 368 958 373 922Z`, '#50261e');
    poly('M363 980L382 932 397 962 376 957 361 998Z', '#10545b');
  });
  const head =
    'M225 880L248 850 236 834 269 833 261 806 314 775 294 822 326 806 350 813 321 768 373 794 370 773 405 807 405 818 425 841 395 836 420 848 446 845 420 875 433 874 408 900 403 930 391 938 375 970 359 988 345 988 311 965 302 956 278 947 274 923 243 914 258 899 230 886Z';
  pivot(331, 974, 0.133 * lift + 0.005 * breath, 5 * lift, -up - 25 * lift, () => {
    clip(head, () => c.drawImage(base, 0, 0));
    pivot(371, 842, 0.023 * wind, 0, 0, () =>
      clip('M373 838L445 843 438 865 413 869Z', () => c.drawImage(base, 0, 0)),
    );
    // Feature planes rise relative to ears as chin comes up.
    poly(
      'M304 917L320 898 344 922 353 926 349 914 386 901 385 932 373 961 358 983 346 982 313 957Z',
      '#f6a056',
    );
    poly('M303 919L317 901 341 924 351 928 315 941Z', '#b95324');
    poly('M352 921L349 914 386 901 383 925Z', '#d66b30');
    const blink = Math.max(
      ...[2.7, 6.64, 7.12, 11.66, 16.28, 20.96, 22.04].map(
        (v) => 1 - smooth(Math.abs(t - v) / (v === 6.64 ? 0.23 : 0.135)),
      ),
    );
    const look = 1.8 * S(11.5, 11.73) - 1.3 * S(14, 14.27);
    pivot(349, 938, 0.044 * lift, 0, -12 * lift, () => {
      for (const side of [-1, 1]) {
        const x = side < 0 ? 328 : 371,
          y = side < 0 ? 940 : 932;
        pivot(x, y, -0.19, 0, 0, () => {
          c.translate(x, y);
          poly('M-19 -13Q-13 -21 14 -18L18 -13 8 -12 -18 -9Z', '#25191c');
          const h = (1 - blink) * (8 + 5 * lift);
          const eye = 'M-14 -3 Q0 ' + (-3 - h * 0.31) + ' 13 -5 Q2 ' + (h * 1.7 - 3) + ' -14 -3Z';
          clip(eye, () => {
            box('#ffe7b3', -16, -12, 33, 26);
            oval(2 + look, 3 - 4 * lift, 6.4, 7.5, '#151621');
            oval(4 + look, -1 - 3 * lift, 1, 1, '#fff2ca');
          });
          poly(
            'M-16 -6 Q0 ' + (-4 - h * 0.32) + ' 15 -7 L12 -3 Q-1 ' + (-1 - h * 0.3) + ' -12 -2Z',
            '#2a171b',
          );
        });
      }
      poly('M351 933L359 950 353 954 348 951 354 949Z', '#bb5423');
      poly('M343 970Q351 ' + (962 + 4 * lift) + ' 365 965L358 967Z', '#783423');
    });
  });

  // Reader and newspaper rotate about their supports.
  const adjust = S(5.45, 5.92) - 0.62 * S(6, 6.8) - 0.65 * S(15.5, 16.2);
  pivot(774, 933, 0.024 * sin(t * 0.87) + 0.035 * adjust, 0, -1.8 * sin(1.28 * t), () =>
    clip(
      'M716 838L751 792 751 784 789 768 836 789 861 820 842 863 853 880 824 926 795 942 749 900Z',
      () => c.drawImage(base, 0, 0),
    ),
  );
  pivot(659, 1113, 0.006 * sin(1.3 * t) - 0.024 * adjust, 0, -2 * adjust, () => {
    clip(
      'M646 1115L658 1063 679 1069 700 1068 757 963 893 985 997 934 947 1044 961 1048 946 1096 923 1099 910 1138 839 1161 710 1149 722 1097 659 1132Z',
      () => c.drawImage(base, 0, 0),
    );
    pivot(928, 1012, 0.034 * wind, 0, 0, () =>
      clip('M925 966L999 934 964 1018 927 1030Z', () => c.drawImage(base, 0, 0)),
    );
  });
  pivot(336, 1220, 0.022 * sin(t * 2) * exp(-((t - 12) ** 2) / 2) + 0.025 * lift, 0, 0, () =>
    clip('M301 1215H380V1303H300Z', () => c.drawImage(base, 0, 0)),
  );
  // Directional light and moving leaf shadows.
  blend('multiply', 0.25 * morning + 0.57 * gold, () => box('#ffbc78'));
  const sunX = -240 + S(0, 16) * 1590;
  for (let i = 0; i < 6; i++) {
    const x = sunX + (i - 3) * 155 + wind * 11,
      y = 1010;
    const dx = (545 - sunX) * 1.37;
    const beam = 'M' + x + ' 160l' + (72 + 17 * sin(i + t)) + ' 0 ' + dx + ' 1460h-121Z';
    blend('screen', (0.14 * morning + 0.14 * gold + 0.014) * (1 - blue), () => {
      const ray = c.createLinearGradient(0, 279, 0, 1538);
      ray.addColorStop(0, '#ffcf5200');
      ray.addColorStop(0.29, '#ffda61');
      ray.addColorStop(1, '#ffaf3720');
      poly(beam, ray);
    });
    blend('multiply', (0.23 * morning + 0.32 * gold + 0.07) * (1 - blue), () =>
      poly(
        'M' + i * 215 + ' 1439l63 0 ' + dx * 0.45 + ' 111H' + (i * 215 + dx * 0.45) + 'Z',
        '#122e58',
      ),
    );
  }
  glow(0, 646, 950, 1100, '#ffcb58', morning * 0.63);
  glow(1050, 602, 1100, 1220, '#ff7516', gold * 0.79);
  glow(710 - (t - 11) * 144, 909, 178, 355, '#ffb338', gold * 0.56);
  for (let i = 1; i < 50; i++)
    oval(
      544 + 510 * sin(i * 44 + t * 0.042),
      808 + 549 * cos(i * 23 + t * 0.065),
      1.6,
      1.6,
      'rgba(255,242,162,' + 0.57 * (gold + morning) * (0.5 + 0.5 * sin(t + i)) + ')',
    );
  // Preserve local colour under the tube while the street turns navy.
  const pool = surface();
  if (lamp > 0) {
    pool.drawImage(c.canvas, 0, 0);
    pool.globalCompositeOperation = 'multiply';
    pool.fillStyle = '#ffdfae';
    pool.fillRect(0, 0, 1108, 1882);
    pool.globalCompositeOperation = 'destination-in';
    const cutoff = pool.createLinearGradient(0, 765, 0, 853);
    cutoff.addColorStop(0, 'transparent');
    cutoff.addColorStop(1, 'white');
    pool.fillStyle = cutoff;
    pool.fillRect(0, 0, 1108, 1882);
    pool.globalCompositeOperation = 'destination-in';
    const m = pool.createRadialGradient(532, 996, 190, 532, 996, 721);
    m.addColorStop(0, '#fff');
    m.addColorStop(0.55, '#ffffffca');
    m.addColorStop(1, '#ffffff00');
    pool.fillStyle = m;
    pool.fillRect(0, 0, 1108, 1882);
  }
  blend('multiply', blue, () => box('#6485bb'));
  blend('multiply', night, () => box('#31648a'));
  const lit = lamp * 0.96;
  blend('source-over', lit, () => {
    c.resetTransform();
    c.drawImage(pool.canvas, 0, 0);
  });
  if (lit > 0) {
    c.save();
    const mask = c.createRadialGradient(558, 981, 294, 558, 981, 789);
    mask.addColorStop(0, '#ffeda8');
    mask.addColorStop(1, '#285288');
    blend('screen', 0.1 * lit, () => box(mask));
    c.restore();
  }
  // Windows switch on independently.
  blend('source-over', blue, () => poly('M173 748L222 705 271 748H260V785H181V748Z', '#071f32'));
  for (const [x, y, start] of [
    [590, 766, 16.4],
    [616, 766, 17.2],
    [208, 755, 17.84],
  ]) {
    const a = S(start, start + 0.36);
    blend('source-over', a, () => {
      box('#ffcf66', x, y, 17, 785 - y);
      box('#ffed9b', x + 3, y, 5, 785 - y);
    });
    glow(x + 7, y + 8, 74, 68, '#ff9c2c', 0.61 * a);
    glow(x, 1760, 26, 154, '#ff9f42', 0.24 * a);
  }
  box('#10222b', 327, 427, 448, 52);
  poly('M337 429H766L760 467H342Z', '#405154');
  box('#b9b9a1', 350, 453, 399, 20);
  blend('source-over', lamp, () => box('#fffad0', 350, 453, 399, 20));
  glow(549, 465, 413, 145, '#ffab38', lamp * 0.91);
  glow(545, 515, 567, 570, '#ff9631', lamp * 0.33);
  // Reflections stretch and break along the pavement.

  for (let y = 1598; y < 1902; y += 4) {
    const shift = 4 * sin(y * 0.33 + t) + 2 * sin(y * 0.17 - t * 1.6);
    blend('source-over', 0.36, () =>
      c.drawImage(c.canvas, 0, 1542 - (y - 1598) * 1.88, 1080, 8, 26 + shift, y, 1080, 4),
    );
  }
  glow(545, 1810, 215, 86, '#ffad30', lamp * 0.64);
  for (let i = 0; i < 27; i++)
    blend('screen', lamp * (0.31 + 0.24 * sin(i * 3 + t)), () =>
      box('#ffd271', 505 + sin(i * 51) * 72 + sin(i + t) * 6, 1760 + i * 3, 34 + 33 * cos(i * 71), 2.4),
    );
  for (const hit of [1.32, 3.69, 7.94, 12.57, 18.28, 23.57]) {
    const age = t - hit,
      u = 1 + age / 0.66;
    if (u > -0.55 && u < 1) {
      const y = 339 + 1329 * Math.max(0, u) ** 2;
      const size = smooth((u + 0.55) * 2);
      oval(557, y, 5 * size, 8 * size + 8 * Math.max(0, u), '#b9eaf5');
      oval(559, y + 2, 2, 4 * size, '#fffbe1');
    }
    if (age >= 0 && age < 1.44) {
      for (let j = 0; j < 3; j++) {
        const p = (age - 0.13 * j) / 1.44;
        if (p <= 0) continue;
        const r = 140 * (1 - (1 - p) ** 2);
        if (j === 0) {
          c.save();
          c.beginPath();
          c.ellipse(557, 1668, r+6, r*0.196+2, 0, 0, 2*PI);
          c.ellipse(557, 1668, Math.max(0,r-10), Math.max(0,r*0.196-3), 0, 0, 2*PI);
          c.clip('evenodd');
          c.resetTransform();
          c.drawImage(c.canvas, 5*(1-p), 3*(1-p));
          c.restore();
        }
        c.beginPath();
        c.ellipse(557, 1668, r, r * 0.196, 0, 0, 2 * PI);
        c.strokeStyle = 'rgba(255,245,204,' + 0.95 * (1 - p) ** 2 + ')';
        c.lineWidth = 3 - 2 * p;
        c.stroke();
      }
      for (let k = -1; k <= 1; k += 2)
        if (age < 0.25) oval(557 + k * age * 117, 1668 - age * (0.25 - age) * 1330, 2, 4, '#fff4c5');
    }
  }
}
export const Waktu: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null),
    f = useCurrentFrame(),
    { fps } = useVideoConfig();
  const [hold] = useState(() => delayRender('Panel halte'));
  useLayoutEffect(() => {
    const draw = () => {
      if (ref.current && layers) {
        paint(ref.current.getContext('2d', { willReadFrequently: true })!, f / fps, layers);
        continueRender(hold);
      }
    };
    if (layers) {
      draw();
      return;
    }
    const img = new Image();
    img.onload = () => {
      layers = prepare(img);
      draw();
    };
    img.onerror = () => cancelRender(Error('Waktu.png'));
    img.src = location;
    return () => {
      img.onload = null;
    };
  }, [f, fps, hold]);
  return <canvas width={1080} height={1920} ref={ref} />;
};
