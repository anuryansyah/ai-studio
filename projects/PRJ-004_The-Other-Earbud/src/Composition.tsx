import React, { useLayoutEffect, useRef, useState } from 'react';
import { Audio, delayRender, continueRender, cancelRender, useCurrentFrame } from 'remotion';
// @ts-ignore asset
import train from '../../../assets/presets/Cinematic-2D/environments/Empty Coastal Train at Golden Sunset.png';
// @ts-ignore asset
import arga from '../../../assets/presets/Cinematic-2D/characters/Arga.png';
// @ts-ignore asset
import nara from '../../../assets/presets/Cinematic-2D/characters/Nara.png';
// @ts-ignore asset
import mix from '../assets/sfx/earbud-mix-v002.wav';
type C = CanvasRenderingContext2D;
type Pt = [number, number];
const { sin, cos, PI, exp } = Math;
const surface = (w = 941, h = 1672) => {
  const el = document.createElement('canvas');
  el.width = w;
  el.height = h;
  return el.getContext('2d', { willReadFrequently: true })!;
};
const clamp = (u: number) => Math.max(0, Math.min(1, u));
const smooth = (u: number) => clamp(u) ** 2 * (3 - 2 * clamp(u));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const path = (c: C, p: string, col: string) => {
  c.fillStyle = col;
  c.fill(new Path2D(p));
};
function prepare([bg, A, N]: HTMLImageElement[]) {
  const interior = surface(),
    night = surface();
  interior.drawImage(bg, 0, 0);
  for (const x of [145, 478, 800]) interior.drawImage(bg, 217, 127, 107, 143, x - 53, 127, 107, 143);
  // Rebuild unlit fabric and floor from nearby material. Map sea and sky separately.
  const buf = interior.getImageData(0, 0, 941, 1672),
    d = buf.data;
  for (let y = 0; y < 1672; y++)
    for (let x = 0; x < 941; x++) {
      const i = (941 * y + x) * 4,
        r = d[i],
        g = d[i + 1],
        b = d[i + 2],
        l = r * 0.29 + g * 0.58 + b * 0.13;
      let col = [l * 0.39, l * 0.61, l * 0.79 + 12];
      if (y > 318 && y < 763 && x > 82 && x < 859) {
        const h = clamp((y - 320) / 290);
        if (y < 610 && r > g) col = [11 + 74 * h ** 3, 26 + h * 57, 64 + 69 * h + (g - 130) * 0.08];
        else if (y >= 610 && r > g) col = [23 + g * 0.04, 60 + g * 0.04, 91 + g * 0.05];
        else col = [l * 0.22, l * 0.52, l * 0.76 + 16];
      } else if (y >= 796 && y < 1208 && x > 56 && x < 883 && r > g * 0.46) {
        const j = ((y >= 1078 && y < 1148 ? 1050 + (y % 15) : y) * 941 + 100 + (x % 74)) * 4;
        const k = d[j + 1] * 0.74 + ((x * 47 + y * 61) % 17);
        col = [k * 0.19, k * 0.85, k + 7];
      } else if (y > 1415 && r > 133) col = [23 + g * 0.04, 38 + g * 0.045, 54 + g * 0.04];
      else if (y < 320) col = [l * 0.74, l * 0.69, l * 0.64 + 10];
      d[i] = col[0];
      d[i + 1] = col[1];
      d[i + 2] = col[2];
    }
  night.putImageData(buf, 0, 0);
  // Isolate character-sheet portraits along their painted silhouettes.
  function portrait(src: HTMLImageElement, p: string) {
    const ctx = surface(500, 900);
    ctx.clip(new Path2D(p));
    ctx.drawImage(src, 0, 0);
    const data = ctx.getImageData(0, 570, 500, 300),
      pix = data.data;
    for (let j = 0; j < pix.length; j += 4) {
      const x = (j / 4) % 500,
        y = Math.floor(j / 2000) + 570;
      if (
        (src === A ? x < 156 || x > 285 || y < 641 : x < 214 || x > 361 || y < 603) &&
        (src === A
          ? false
          : pix[j] < 11 && pix[j + 1] > 15 && pix[j + 2] - pix[j + 1] < 10 && pix[j + 2] < 50)
      )
        pix[j + 3] = 0;
    }
    const alpha = pix.slice();
    for (let i = 502; i < 149498; i++) {
      let count = 0;
      for (let y = -1; y <= 1; y++)
        for (let x = -1; x <= 1; x++) if (alpha[(i + x + y * 500) * 4 + 3]) count++;
      if (count < 4) pix[i * 4 + 3] = 0;
      else if (count > 6) pix[i * 4 + 3] = 255;
    }
    ctx.putImageData(data, 0, 570);
    return ctx.canvas;
  }
  const boy = portrait(
    A,
    'M69 701L89 708 122 664 86 694 114 654 102 641 134 649 118 622 151 590 138 610 138 633 185 602 234 613 230 594 210 577 251 594 258 619 291 618 318 644 335 640 321 665 320 685 326 685 337 689 310 718 310 733 303 725 302 745 289 763 278 765 278 773 246 807 232 809 184 784 164 786 150 770 145 785 135 757 104 769 111 729 88 735Z',
  );
  const girl = portrait(
    N,
    'M140 671L160 637 152 637 179 610 212 607 235 584 270 586 308 573 343 594 375 600 395 645 447 644 433 672 457 701 448 739 421 748 451 764 455 810 389 830 337 813 336 722 319 740 265 770 232 742 226 767 198 783 155 776 173 740 150 711 178 703 164 689Z',
  );
  return { bg, interior: interior.canvas, night: night.canvas, boy, girl };
}
let cache: ReturnType<typeof prepare> | undefined;
function paint(c: C, f: number, { bg, interior, night, boy, girl }: ReturnType<typeof prepare>) {
  const t = f / 24,
    cold = f >= 420,
    S = (a: number, b: number) => smooth((t - a) / (b - a)),
    breath = sin(t * 1.65 + 0.4 * sin(t)),
    sway = sin(3 * t) + 0.37 * sin(7.8 * t);
  const scope = (fn: () => void) => {
    c.save();
    fn();
    c.restore();
  };
  const at = (x: number, y: number, r: number, s: number, fn: () => void) =>
    scope(() => {
      c.translate(x, y);
      c.rotate(r);
      c.scale(s, s);
      fn();
    });
  const P = (p: string, col: string) => path(c, p, col);
  const L = (p: string, col: string, w: number) => {
    c.lineWidth = w;
    c.strokeStyle = col;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.stroke(new Path2D(p));
  };
  const E = (x: number, y: number, w: number, h: number, col: string) => {
    c.fillStyle = col;
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, 2 * PI);
    c.fill();
  };
  const glow = (x: number, y: number, r: number, col: string, a: number) =>
    scope(() => {
      c.globalAlpha = a;
      c.globalCompositeOperation = 'screen';
      let g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, col);
      g.addColorStop(1, 'transparent');
      c.fillStyle = g;
      c.fillRect(x - r, y - r, r * 2, r * 2);
    });
  const cable = (p: string, w = 3.6) => {
    L(p, '#14212e80', w + 2);
    L(p, cold ? '#cae9fc' : '#fff8e5', w);
  };
  function bud(x: number, y: number, r: number, s = 1) {
    at(x, y, r, s, () => {
      L('M3 1L4 18', '#678092', 8);
      L('M3 1L4 18', '#f7fcff', 6);
      E(0, 0, 11, 10, '#8396a1');
      E(-1, -1, 10, 9, '#fffef6');
      E(-5, -2, 3, 5, '#334650');
      E(3, -5, 4, 2, 'white');
      L('M3 13L5 13', '#7993a4', 1.5);
    });
  }
  const skin = cold ? '#b8806a' : '#ee8745',
    sun = cold ? '#f1b585' : '#ffd180',
    shade = cold ? '#533944' : '#a64220',
    deep = cold ? '#362833' : '#67261a';
  const plate = cold ? night : interior;
  function carriage() {
    c.drawImage(plate, 0, 0);
    scope(() => {
      c.beginPath();
      c.roundRect(86, 322, 770, 436, 61);
      c.clip();
      // Keep horizon level while the distant coast drifts to the left.
      const drift = t * 3.1;
      c.drawImage(plate, 86 + drift, 322, 770 - drift, 436, 86, 322, 770, 436);
      for (let i = 0; i < 64; i++) {
        const x = 90 + ((i * 173 + 1500 - t * 9) % 767),
          y = 615 + ((i * 73) % 106);
        if (cold && i < 26) {
          const q = 590 + (i % 7);
          E(x, q, 2, 1.4, '#ffda96');
          glow(x, q, 10, '#ffa244', 0.39);
        }
        E(x, y, 8 + 6 * sin(i + t * 3), 1, cold ? '#8accff51' : '#fff0ad75');
      }
      for (let i = 0; i < 3; i++) {
        const x = 920 - ((t * 435 + 1670 + i * 1850) % 5550);
        if (x < 28) continue;
        L('M' + x + ' 305v460', cold ? '#081f32' : '#243737', 22);
        L('M' + (x - 64) + ' 422h128', '#26383c', 10);
      }
      for (let i = 0; i < 82; i++) {
        const x = 915 - ((t * 314 + i * 83) % 935);
        at(x, 772, 0.3 + 0.45 * sin(i), 0.55 + 0.52 * cos(i * 14) ** 2, () => {
          P(
            'M0 0Q-22 -82 -9 -140Q-6 -54 12 -2L35 -84 13 0Z',
            cold ? '#0b2236' : i % 3 ? '#223c32' : '#566030',
          );
        });
      }
      P('M90 318H255L620 760H489Z', '#ffffff0b');
    });
    for (const x of [145, 478, 800]) {
      at(x, 124, 0.049 * sin(t * 2.49 + x * 0.002) + 0.014 * sin(t * 4.1), 1, () => {
        c.beginPath();
        c.moveTo(-12, 0);
        c.lineTo(-12, 46);
        c.lineTo(-50, 112);
        c.quadraticCurveTo(-54, 140, -28, 140);
        c.lineTo(31, 140);
        c.quadraticCurveTo(61, 134, 45, 101);
        c.lineTo(12, 46);
        c.lineTo(12, 0);
        c.closePath();
        c.moveTo(-6, 70);
        c.lineTo(5, 70);
        c.lineTo(34, 121);
        c.lineTo(-32, 121);
        c.closePath();
        c.clip('evenodd');
        if (cold) c.filter = 'brightness(.58) saturate(.48)';
        c.drawImage(bg, x - 54, 124, 108, 143, -54, 0, 108, 143);
      });
    }
    glow(474, 17, 609, '#ffb776', cold ? 0.14 : 0.065);
  }
  const insert = (f >= 144 && f < 216) || (f >= 552 && f < 648);
  const offer = (a: number, b: number) => S(a, b);
  // Both inserts use identical lens, wrist coordinates and extension curve.
  function detail() {
    c.setTransform(2, 0, 0, 2, 0, 0);
    c.drawImage(plate, 376, 845, 175, 311, 0, 0, 540, 960);
    P('M0 0H540V960H0Z', cold ? '#0415304c' : '#10252b30');
    const reach = cold ? offer(24, 25) : offer(6, 7),
      pickup = cold ? S(23.31, 23.99) : 1,
      fall = cold ? S(26.2, 27) : S(8.25, 9);
    const x = lerp(310, 139, pickup) + 120 * reach,
      y = lerp(837, 538, pickup) - 69 * reach + fall * 53;
    const handX = x - 175 * (cold ? 1 - S(23, 23.31) : 0);
    const lift = cold ? 0 : S(7.89, 8.98),
      take = cold ? 0 : S(7.1, 7.85);
    const bx = x + lift * 248,
      by = y - 27 - lift * 324 - fall * (cold ? 0 : 53);
    if (cold) E(306, 820, 46 * (1 - pickup), 7, '#03192965');
    // palm and far fingers
    at(handX, y + 17 * (1 - pickup), fall * 0.14 - 0.11 * (1 - pickup), 1, () => {
      P(
        'M-420 -13L-126 0 -54 -30 -21 -34 17 -24 62 -23 126 -44Q146 -44 134 -28L83 6 47 42 -28 64 -108 66 -400 139Z',
        shade,
      );
      P('M-400 -1L-98 6 -42 -19 10 -12 76 -15 130 -38 114 -17 31 40 -52 51 -400 101Z', skin);
      P('M-429 58L-100 10 -57 -12 -32 -8 -74 20Z', sun);
      P('M-58 4L-39 -14 9 -58Q27 -66 22 -47L-5 -17 32 -3Z', skin);
      L('M-79 2L-37 -21 10 -58', sun, 4);
      for (let i = 0; i < 4; i++) {
        at(22 - i * 4, 2 + i * 11, 0.075 * i + fall * 0.1, 1, () => {
          const len = [122, 137, 121, 92][i];
          P(
            'M-23 2L39 -13 ' +
              (len - 19) +
              ' -39 Q' +
              (len + 9) +
              ' -44 ' +
              len +
              ' -30 L' +
              (len - 26) +
              ' -10 58 9 5 17Z',
            i === 3 ? shade : skin,
          );
          L('M41 -11L' + (len - 18) + ' -37 ' + (len - 4) + ' -36', sun, 3);
          L('M46 6L' + (len - 24) + ' -9 ' + len + ' -30', deep, 2);
        });
      }
      P('M-58 42L-10 10 26 20 -19 25Z', shade);
    });
    const wire =
      'M' +
      bx +
      ' ' +
      (by + 4) +
      ' C' +
      (bx - 2) +
      ' ' +
      (by + 144) +
      ' ' +
      (90 + 14 * sway) +
      ' 933 -42 739';
    cable(wire, 5);
    bud(bx, by, -0.36 + lift * 0.82, 2.05);
    if (!cold) {
      at(bx + 268 * (1 - take), by - 15 * (1 - take), 0, 1, () => {
        const grip = S(7.67, 7.94);
        P(
          'M365 -220L183 -127 118 -110 64 -83 9 -62 -19 -14Q-20 -3 -8 0L24 -29 83 -36 30 -1 57 19 121 -19 168 -57 349 -87Z',
          '#ba5228',
        );
        P(
          'M371 -220L165 -129 78 -96 1 -58 -21 -16Q-19 -6 -8 -7L18 -38 95 -58 144 -45 225 -107 350 -120Z',
          '#fb9851',
        );
        L('M354 -218L156 -126 77 -95 1 -58 -21 -17', '#ffdb83', 5);
        for (let i = 0; i < 3; i++) L('M' + (112 + i * 18) + ' -64l-30 47 -30 -5', '#8f3c23', 8);
        at(0, 24 * (1 - grip), 0, 1, () => {
          P('M156 -79L93 -43 61 -22 11 -13Q-6 3 15 13L71 10 122 -18Z', '#ffae67');
          P('M16 -9L37 -10 32 2 11 3Z', '#ffe2b1');
          L('M14 13L70 11 126 -21', '#8e4226', 3);
        });
      });
    }
    glow(118, 332, 380, '#ffac40', cold ? 0.03 : 0.24);
  }

  function scene() {
    const close = t < 3,
      two = t >= 3 && t < 6;
    const zoom = close ? 2.66 + 0.095 * t : two ? 1.51 : 1;
    const cx = close ? 379 : two ? 470 : 470.5,
      cy = close ? 683 : two ? 757 : 836;
    c.setTransform(
      (1080 / 941) * zoom,
      0,
      0,
      (1920 / 1672) * zoom,
      540 - ((cx * 1080) / 941) * zoom,
      960 - ((cy * 1920) / 1672) * zoom + 0.86 * sway,
    );
    carriage();
    const lean = S(10.49, 12.5),
      respond = S(12.52, 14),
      down = S(21.5, 23) + 0.6 * S(28, 29);
    const aX = 332 + (cold ? 0 : respond * 49) + 2 * sway,
      aY = 654 + breath * 2 + (cold ? down * 12 : respond * 26);
    const aR = 0.142 + 0.13 * S(3.04, 3.67) + (cold ? 0.148 * down : 0.185 * respond) + sway * 0.006;
    const nX = 614 - 103 * lean + sway * 2,
      nY = 704 + lean * 22 + 2 * sin(t * 1.8);
    const nR = 0.12 - 0.17 * (S(3.7, 4.32) - S(5.1, 5.9)) - 0.565 * lean + 0.007 * sway;
    const point = (x: number, y: number, r: number, u: number, v: number): Pt => [
      x + u * cos(r) - v * sin(r),
      y + u * sin(r) + v * cos(r),
    ];
    const right = point(aX, aY, aR, -49, 25),
      left = point(aX, aY, aR, 54, 4),
      near = point(nX, nY, nR, 51, 10);
    const show = !cold && !close;
    // Seated foreshortening and contact shadows.
    function legs(x: number, female: boolean) {
      const dark = female ? '#2c2922' : '#0a1421',
        mid = female ? '#635038' : '#182438',
        light = female ? '#91714a' : '#26354c';
      E(x, 1107, 151, 38, '#001319b8');
      E(x, 1478, 184, 22, '#0310149e');
      for (const side of [-1, 1])
        scope(() => {
          c.translate(x, 0);
          c.scale(side * 0.866, 1);
          P('M-4 974L88 968 130 1058 130 1119 107 1403 37 1403 19 1151 -6 1113Z', dark);
          P('M6 986L85 991 128 1067 103 1351 108 1390 54 1390 26 1105 0 1099Z', mid);
          P('M9 1028L82 993 117 995 142 1031 132 1111 94 1081 50 1122 17 1101Z', mid);
          P('M11 1044L84 998 114 999 140 1033 95 1026 42 1050 90 1018Z', light);
          P('M31 1076L73 1042 110 1039 51 1068 42 1092Z', dark);
          P('M122 1007L142 1031 136 1092 133 1035Z', signColor());
          function signColor() {
            return side > 0 ? '#ffbd59' : '#218f92';
          }
          P('M29 1101L50 1133 82 1116 49 1198 65 1298 78 1380 49 1390Z', dark);
          P('M136 1048L133 1060 108 1395 102 1379 124 1067Z', side > 0 ? '#efa130' : '#249295');
          if (female) {
            P('M82 1136L128 1126 128 1233 75 1244Z', '#342c22');
            P('M87 1145L124 1139 120 1224 79 1237Z', '#745536');
            P('M78 1139L131 1128 129 1150 78 1162Z', '#99754c');
          }
          P('M53 1390L98 1387 103 1445 56 1445Z', '#cb6a33');
          P(
            'M50 1422L77 1406 101 1410 114 1429 153 1447 162 1463 162 1481 43 1481 41 1452Z',
            '#b59370',
          );
          P('M51 1421L74 1429 82 1414 103 1414 115 1434 150 1449 158 1460 91 1458 48 1440Z', '#ffe5bc');
          P('M43 1463L163 1463 161 1476 44 1476Z', '#fff2d4');
          L('M79 1436l31 -8M89 1444l31 -8M99 1452l32 -9', '#705e55', 4);
        });
    }
    legs(330, false);
    if (show) legs(610, true);
    // Front of shirt and jacket stay attached to the seated pelvis.
    const rust = '#ac4620',
      teal = '#105055';
    function torso(x: number, angle: number, girl: boolean) {
      at(x, 1016, angle, 1, () => {
        const top = girl ? -241 : -295;
        c.scale(1, 1 + breath * 0.009);
        P(
          'M-106 0L-101 ' + (top + 40) + ' -34 ' + top + ' 44 ' + top + ' 108 ' + (top + 45) + ' 94 3Z',
          girl ? '#191820' : '#ead6b5',
        );
        P('M-80 -142L5 -51 79 -155 59 -73 -65 -1Z', girl ? '#29282a' : '#b59877');
        P(
          'M-33 ' +
            (top - 69) +
            'L-30 ' +
            (top + 22) +
            ' 7 ' +
            (top + 39) +
            ' 37 ' +
            (top + 24) +
            ' 37 ' +
            (top - 66) +
            'Z',
          shade,
        );
        P(
          'M-21 ' + (top - 49) + 'L11 ' + (top + 36) + ' 37 ' + (top + 19) + ' 34 ' + (top - 58) + 'Z',
          skin,
        );
        for (const sign of [-1, 1])
          scope(() => {
            c.scale(sign, 1);
            c.translate(0, top);
            P(
              'M32 -21L111 19 96 ' + (-top + 2) + ' 36 ' + (-top - (girl ? 35 : 0)) + ' 43 95 21 42Z',
              girl ? rust : teal,
            );
            P('M110 20L98 193 48 228 72 151 63 106Z', girl ? '#672416' : '#082932');
            P('M27 -14L51 62 36 51 45 120 20 65Z', girl ? '#521e15' : '#091e29');
            P('M30 -22L74 34 37 25 21 58Z', girl ? '#db672c' : '#187678');
            P('M31 -22L112 18 106 43 101 24Z', sign === 1 ? '#ffcc55' : '#45b6b6');
            if (girl) {
              P('M48 82L93 70 92 133 55 145Z', '#803119');
              P('M47 78L96 69 93 88 54 99Z', '#db6c32');
            }
          });
        if (!girl) {
          L('M-72 -266L67 -16', '#09141d', 26);
          L('M-77 -258L57 -14', '#192431', 6);
          P('M23 -39L93 -58 111 -35 113 28 92 40 23 37 12 14Z', '#7a420e');
          P('M25 -33L92 -48 105 20 90 32 30 29Z', '#efa00e');
          P('M17 -37L90 -55 102 -22 67 -2 32 -6Z', '#ffcb2c');
          L('M20 -35L32 -6 68 -2 100 -20', '#6b390b', 5);
        }
      });
    }
    torso(330, cold ? 0.018 : -0.01 + respond * 0.103, false);
    if (show) torso(610, -0.012 - lean * 0.19, true);
    // Forearms use the elbow as the hinge. Each hand has a separate contact pose.
    function arm(s: Pt, e: Pt, w: Pt, girl: boolean, emblem = false) {
      const cloth = girl ? rust : teal;
      L('M' + s + 'L' + e, shade, 47);
      L('M' + s + 'L' + e, skin, 39);
      L('M' + e + 'L' + w, shade, 37);
      L('M' + e + 'L' + w, skin, 32);
      L('M' + [e[0] + 7, e[1] - 9] + 'L' + [w[0] + 6, w[1] - 6], sun, 6);
      at(...s, Math.atan2(s[0] - e[0], e[1] - s[1]), 1, () => {
        const b = girl ? 139 : 109;
        P('M-33 -5L-6 -20 29 -6 43 ' + b + ' -38 ' + (b + 4) + 'Z', cloth);
        P('M-28 16L-6 87 11 ' + b + ' -36 ' + (b + 3) + 'Z', girl ? '#74250f' : '#092a36');
        P('M-5 -20L30 -7 45 ' + b + ' 35 ' + b + ' 22 -2Z', '#ffb631');
        if (girl) P('M-43 110L18 94 44 109 39 144 -40 148Z', '#d46028');
        if (emblem) {
          E(6, 59, 20, 20, '#ffbd0d');
          E(14, 53, 17, 17, cloth);
        }
      });
    }
    function fingers(x: number, y: number, r: number, s = 1) {
      at(x, y, r, s, () => {
        P('M-18 -10L13 -11 24 14 16 52 -7 56 -23 24Z', shade);
        P('M-15 -8L12 -7 19 18 -17 32Z', skin);
        for (let j = 0; j < 4; j++)
          L(
            'M' + (-15 + j * 10) + ' 21l' + (j - 2) * 1.7 + ' ' + (27 - 6 * Math.abs(j - 1.3)),
            skin,
            8,
          );
        L('M11 4L26 25 22 34', sun, 9);
      });
    }
    arm([233, 765], [191, 947], [245, 1043], false);
    fingers(245, 1043, -0.3);
    if (show) {
      arm([699 - lean * 44, 792], [735, 957], [692, 1041], true);
      fingers(692, 1041, 0.19, 0.93);
    }
    const blink = (times: number[]) =>
      Math.max(...times.map((v) => 1 - smooth(Math.abs(t - v) / 0.146)));
    const blinkA = Math.max(
      blink([1.74, 3.29, 5.04, 9.75, 12.66, 20.88, 27.75]),
      cold ? 0 : S(13.42, 13.8),
    );
    const smile = (S(4.62, 5.18) * (1 - S(6, 9)) + 0.68 * S(12.55, 13.8)) * (cold ? 0 : 1);
    at(aX, aY, aR, 0.88, () => {
      c.translate(-225, -739);
      c.drawImage(boy, 0, 0);
      // Preserve the original painted jaw, hair, ears and eye contours.
      const look = 1 - S(3.15, 3.53) + S(21.5, 22.56);
      if (look > 0) {
        scope(() => {
          c.globalAlpha = clamp(look);
          for (const [x, y] of [
            [192, 733],
            [248, 719],
          ]) {
            at(x, y, -0.23, 1, () => {
              c.clip(new Path2D('M-18 -3Q0 -11 17 -4Q11 12 -7 7Z'));
              E(0, 0, 23, 12, '#ffe2b0');
              E(8 - 12 * look + down * 8, -2 + down * 6, 8, 9, '#191a20');
              E(10 - 12 * look + down * 8, -5 + down * 6, 1.7, 1.7, 'white');
            });
          }
        });
      }
      if (blinkA > 0)
        scope(() => {
          c.globalAlpha = blinkA;
          P('M170 730L208 721 217 737 187 748Z', '#cb6733');
          P('M230 712L268 705 270 726 239 734Z', '#ef9647');
          L('M173 733Q191 742 209 729M234 718Q248 728 265 714', '#321c20', 4);
        });
      if (smile > 0)
        scope(() => {
          c.globalAlpha = clamp(smile * 1.6);
          P('M217 780L246 768 246 775 223 784Z', '#ec934b');
          L('M221 775Q237 782 250 767', '#71311e', 2.6);
        });
      const arch = S(4.61, 4.79) - S(4.82, 5.21);
      if (arch > 0) {
        P('M210 694L255 681 267 704 227 707Z', '#e98f45');
        at(0, -6 * arch, 0, 1, () => P('M212 696L250 684 267 698 248 694 222 707Z', '#171821'));
      }
    });
    if (show)
      at(nX, nY, nR, 0.8, () => {
        c.translate(-285, -690);
        c.drawImage(girl, 0, 0);
        const closed = Math.max(blink([3.88, 5.65, 9.54]), S(11.5, 12.2));
        scope(() => {
          c.globalAlpha = closed;
          P('M218 687L245 677 246 698 224 701Z', '#df7531');
          P('M264 661L301 653 304 675 268 680Z', '#fb9848');
          L('M220 689Q231 695 245 686M268 669Q288 678 305 661', '#31191a', 4);
        });
        E(294, 681, 2.4, 2.3, '#481d0b');
        at(349, 721, -0.16 * sway + 0.19 * lean, 1, () => {
          L('M0 -5C-16 13 3 26 6 6L4 -3', '#ffbd32', 4);
        });
      });
    const raise = S(5.27, 5.91) * (cold ? 0 : 1) * (1 - S(6.4, 8.8));
    const reach = S(22.42, 23.22),
      back = S(27, 28.31);
    const wrist: Pt = cold
      ? t < 27
        ? [397 + 131 * reach, 1031 + 61 * reach]
        : [486 - 101 * back, 960 + 63 * back]
      : [400 + raise * (left[0] - 370), 1040 + raise * (left[1] - 991)];
    arm(
      [430 + respond * (cold ? 0 : 16), 761],
      [464 + raise * 56 + reach * 21, 953 - raise * 114],
      wrist,
      false,
      true,
    );
    if (show && t >= 9) {
      arm([538 - lean * 21, 803], [551, 957], [605, 1040], true);
      fingers(605, 1040, -0.21, 0.88);
    }
    const free: Pt = cold
      ? t < 27
        ? [548, 1100]
        : [512 - 117 * back, 935 + 76 * back]
      : t < 6
        ? [left[0] + S(5.88, 6) * 12, left[1] + S(5.88, 6) * 19]
        : near;
    const jx = 368 + (show ? 74 : 0) + sway * 3,
      jy = 958 + (cold ? 54 : 0) + 5 * breath;
    cable(
      'M' +
        right +
        ' C' +
        right[0] +
        ' 802 294 948 ' +
        jx +
        ' ' +
        jy +
        ' Q' +
        (jx + 9) +
        ' 1044 393 982',
    );
    cable(
      'M' +
        free +
        ' C' +
        (free[0] + 6) +
        ' ' +
        (free[1] + (cold ? 66 : 144)) +
        ' ' +
        (jx + 87) +
        ' ' +
        (jy + (cold ? 69 : 10)) +
        ' ' +
        jx +
        ' ' +
        jy,
    );
    E(jx, jy, 5, 7, '#f8fbf9');
    bud(...right, -0.09);
    if (!(cold && t >= 27) && raise <= 0.82) bud(...free, cold ? 1.15 : 0.15);
    if (cold && t >= 27) {
      at(...wrist, -1.6, 0.96, () => {
        P('M-18 -18L24 -9 30 32 8 59 -17 39Z', skin);
        for (let j = 0; j < 4; j++)
          L('M' + (17 - j * 10) + ' 21l-7 ' + (34 - 25 * S(28, 29)), j % 2 ? skin : sun, 9);
        L('M-13 5L-24 20 -10 34', skin, 12);
      });
      bud(free[0], free[1] - 5, 1.15, 0.9);
      if (t > 28) L('M' + (free[0] - 5) + ' ' + (free[1] + 11) + 'l' + 13 * S(28, 29) + ' -3', skin, 8);
    } else {
      fingers(...wrist, 0.2 + raise * 2.26 - reach * 1.34, 0.94);
      if (raise > 0.82) bud(...free, 0.15);
    }
    if (t >= 2.54 && t < 6) {
      const tap = S(2.5, 3.04),
        ear = S(3.64, 4.32),
        rest = S(4.95, 5.8);
      const target: Pt = [
        668 - 229 * tap + 116 * ear + 12 * rest,
        842 - 85 * tap - 35 * ear + 328 * rest,
      ];
      const w: Pt = [target[0] + 51 - 42 * ear, target[1] + 18 + 41 * ear - 106 * rest];
      arm([close ? 675 : 527, 807], [close ? 662 : 570 - 66 * ear, 916 - 42 * ear], w, true);
      at(...w, 1.72 + 1.17 * ear - 2.74 * rest, 0.95, () => {
        fingers(0, 0, 0, 0.79);
        L('M-11 17L-14 62', skin, 9);
        L('M-14 45L-14 60', sun, 4);
      });
    }
    if (cold) {
      scope(() => {
        c.globalCompositeOperation = 'multiply';
        P('M0 0H941V1672H0Z', '#a2c4ec');
      });
      glow(349, 610, 400, '#f6b979', 0.14);
    } else {
      glow(686, 522, 431, '#ffa441', 0.29);
      glow(107 + ((t * 131) % 830), 632, 173, '#ffba59', 0.22);
      const px = 1300 - ((t * 435 + 1670) % 1850);
      P('M' + px + ' 0h126l-612 1672h-129Z', '#031a2e22');
    }
  }
  if (insert) detail();
  else scene();
  c.resetTransform();
  const black = S(15.24, 16.99) - S(18, 19.23) + S(29.5, 29.96);
  if (t > 16 && t < 17) {
    const x = 1080 * (1 - S(16, 17));
    const g = c.createLinearGradient(x - 189, 0, x + 100, 0);
    g.addColorStop(0, '#03112000');
    g.addColorStop(1, '#041221');
    c.fillStyle = g;
    c.fillRect(0, 0, 1080, 1920);
  }
  c.fillStyle = 'rgba(0,0,0,' + black + ')';
  c.fillRect(0, 0, 1080, 1920);
}
export function Earbud() {
  const f = useCurrentFrame(),
    ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender('Train'));
  useLayoutEffect(() => {
    let active = true;
    const draw = () => {
      if (active && ref.current && cache) {
        paint(ref.current.getContext('2d')!, f, cache);
        continueRender(h);
      }
    };
    if (cache) draw();
    else
      Promise.all(
        [train, arga, nara].map(async (url) => {
          const img = new Image();
          img.src = url;
          await img.decode();
          return img;
        }),
      )
        .then((list) => {
          cache = prepare(list);
          draw();
        })
        .catch(cancelRender);
    return () => {
      active = false;
    };
  }, [f, h]);
  return (
    <>
      <canvas width={1080} height={1920} ref={ref} />
      <Audio src={mix} />
    </>
  );
}
