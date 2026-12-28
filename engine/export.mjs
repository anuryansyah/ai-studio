// Dari root studio: node engine/export.mjs <folder-project> preview|social|master|social,master <video> [--copy-master]
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
const [name, choice, source, flag] = process.argv.slice(2);
const check = (ok, message) => {
  if (!ok) throw Error(message);
};
check(
  /^PRJ-\d+_[^/\\]+$/.test(name) &&
    source &&
    ['preview', 'social', 'master', 'social,master'].includes(choice),
  'Periksa project, preset dan video',
);
check(
  !flag ||
    (flag === '--copy-master' && choice.includes('master')) ||
    (flag === '--full' && choice === 'preview'),
  'Opsi tidak sesuai',
);
const root = join('projects', name);
const config = JSON.parse(readFileSync(join(root, 'project.json'), 'utf8').replace(/^\uFEFF/, ''));
const probe = (file) =>
  JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-of', 'json', file])).streams;
const streams = probe(source),
  v = streams.find((s) => s.codec_type === 'video');
const [w, h] = config.resolution;
const [num, den] = v.avg_frame_rate.split('/').map(Number);
const frames = Math.round(config.duration * config.fps);
check(
  num / den === config.fps && +v.nb_frames === frames && Math.abs(w / h - v.width / v.height) < 0.002,
  'FPS, frame atau rasio sumber berbeda',
);
const native = w === v.width && h === v.height;
if (choice.includes('master'))
  check(
    native && (!flag || v.codec_name === 'h264'),
    'Master memerlukan sumber asli. Copy memerlukan H.264',
  );
const a = config.audio;
const original = streams.filter((s) => s.codec_type === 'audio');
if (a) check(['none', 'local', 'procedural', 'hybrid'].includes(a.mode), 'Mode audio tidak dikenal');
if (a?.mode === 'none' && config.voiceover?.mode === 'none')
  check(!original.length, 'Periksa trek sumber dan gunakan visual tanpa audio');
check(original.length <= 1, 'Periksa beberapa stream audio sebelum ekspor');
const mix =
  a?.mix && a.mode !== 'none' && [a.music, a.sfx, a.ambience].some(Boolean) ? join(root, a.mix) : null;
if (mix) {
  check(!original.length, 'Gunakan visual bersih setelah mengintegrasikan audio sumber ke mix');
  const track = probe(mix).find((s) => s.codec_type === 'audio');
  check(Math.abs(track.duration - frames / config.fps) < 0.001, 'Durasi mix tidak cocok');
}
const preview = choice === 'preview';
const folder = preview ? join(root, 'previews') : join('exports', name);
mkdirSync(folder, { recursive: true });
const pattern = preview ? /^preview-v(\d+)\.mp4$/i : /^v(\d+)$/i;
const version = String(
  1 + Math.max(0, ...readdirSync(folder).map((f) => Number(pattern.exec(f)?.[1] || 0))),
).padStart(3, '0');
const dir = preview ? folder : join(folder, 'v' + version);
if (!preview) mkdirSync(dir);
for (const preset of choice.split(',')) {
  const master = preset === 'master';
  const out = join(dir, preview ? 'preview-v' + version + '.mp4' : name + '-' + preset + '.mp4');
  const scale =
    master || flag === '--full'
      ? 1
      : Math.min(
          1,
          (preview ? 1280 : 1920) / Math.max(v.width, v.height),
          (preview ? 720 : 1080) / Math.min(v.width, v.height),
        );
  const size = [v.width, v.height].map((x) => 2 * Math.floor((x * scale) / 2 + 1e-7));
  const video =
    master && flag
      ? ['-c:v', 'copy']
      : [
          '-c:v',
          'libx264',
          '-pix_fmt',
          'yuv420p',
          '-preset',
          preview ? 'veryfast' : 'medium',
          ...(master
            ? ['-crf', '16']
            : ['-b:v', preview ? '3M' : '10M', '-vf', 'scale=' + size.join(':') + ':flags=lanczos']),
        ];
  const sound =
    mix || original.length
      ? [
          '-map',
          mix ? '1:a:0' : '0:a:0',
          '-c:a',
          'aac',
          '-ar',
          '48000',
          '-ac',
          '2',
          '-b:a',
          preview ? '128k' : master ? '320k' : '192k',
        ]
      : ['-an'];
  execFileSync(
    'ffmpeg',
    [
      '-v',
      'error',
      '-xerror',
      '-n',
      '-i',
      source,
      ...(mix ? ['-i', mix] : []),
      '-map',
      '0:v:0',
      ...video,
      ...sound,
      '-movflags',
      '+faststart',
      out,
    ],
    { stdio: 'inherit' },
  );
  const [picture, audio] = probe(out);
  check(
    +picture.nb_frames === frames &&
      picture.width === size[0] &&
      picture.height === size[1] &&
      picture.avg_frame_rate === v.avg_frame_rate &&
      (mix || original.length ? audio?.codec_name === 'aac' : !audio),
    'QC gagal ' + out,
  );
  console.log(out);
}
