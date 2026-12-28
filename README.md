# Studio AI

Buka folder ini di Antigravity atau Codex. Semua proyek berbagi satu engine Remotion untuk video 2D dan Three.js untuk adegan 3D. Aturan produksi dan contoh `project.json` ada di [AGENTS.md](AGENTS.md).

## Mulai bekerja dengan agent

- “Buat proyek Iklan Parfum 30 detik, 9:16, visual-first. Buat storyboard dan panduan VO.”
- “Lanjutkan PRJ-002. Gunakan narasi.wav dari assets/voiceover/ di proyek ini dan buat preview baru.”
- “Revisi opening PRJ-002, pertahankan bagian lain.”
- “Ekspor final PRJ-002 dari preview v002.”

PRJ-002 di atas adalah contoh. Agent memilih nomor berikutnya dari `projects/` dan `exports/`. Berikan ID saat merevisi. Tinjau preview sebelum menyetujui ekspor. Gunakan nomor baru untuk setiap preview dan ekspor.

## Struktur dan aset

- `engine/` menyimpan paket, lockfile, TypeScript dan konfigurasi Remotion. Daftarkan setiap komposisi di `engine/src/index.tsx` dengan ID unik, impor komponen dan data dari `project.json` seperti contoh PRJ-001.
- `projects/<ID_Nama>/` memuat `project.json`, `brief/brief.md`, `src/Composition.tsx`, `assets/`, `previews/` dan bila perlu `temp/`. Tambahkan `brief/script.md` untuk panduan narasi.
- `library/` untuk komponen bersama, `assets/` untuk media bersama dan `references/` untuk referensi umum. Dari `src/Composition.tsx`, impor media dengan path relatif seperti `../assets/orbit.svg` atau `../../../assets/logo.svg`. Bundler menyertakan berkas yang diimpor. Simpan media klien di proyek terkait.
- `exports/<ID_Nama>/vNNN/<ID_Nama>-<preset>.mp4` menyimpan hasil final baru. Nama lama tetap berlaku. Preview berada di `projects/<ID_Nama>/previews/preview-vNNN.mp4`.

## Hybrid Sound Design

Tambahkan aset bersama ke `assets/audio/music/`, `sfx/`, `ambience/` atau `generated/` di bawah `assets/audio/`. Di dalam `projects/<project>/assets/`, buat hanya folder yang diperlukan dari `voiceover/`, `music/`, `sfx/` dan `ambience/`. FFmpeg membaca WAV, MP3, AAC, FLAC dan OGG sesuai codec. Simpan file asli dan gunakan `temp/` project untuk olahan sementara.

Contoh bagian opsional `project.json` untuk VOLTIX

```json
{
  "voiceover": {"mode": "none", "file": null},
  "audio": {
    "mode": "hybrid", "music": false, "sfx": true, "ambience": true,
    "mix": "assets/sfx/voltix-mix-v001.wav"
  }
}
```

VO berdiri sendiri. Mode audio `none` menonaktifkan musik, SFX dan ambience. `local` memakai koleksi lokal, `procedural` memakai sintesis lokal. `hybrid` mengutamakan aset lokal, lalu sintesis atau SFX dan ambience publik yang lisensinya telah diverifikasi per aset. Catat atribusi dan sumber di `SOURCES.md` project. Jangan unduh musik. Musik hanya atas permintaan. Project lama tanpa `audio` tetap mengikuti brief semula.

Skill sound-design menyiapkan lapisan sesuai sakelar dan menyelaraskannya dengan frame. Jika memakai mix terpisah, isi `audio.mix` dengan path relatif ke mix lengkap sepanjang video termasuk VO jika ada. Perbarui mix saat mengubah sakelar. Gunakan visual tanpa suara untuk mix terpisah. Jika video sudah bersuara dan tidak ada mix terpisah, helper mempertahankan isi audionya. Periksa kembali AAC stereo 48 kHz, sekitar −16 hingga −14 LUFS bila sesuai dan puncak maksimal −1 dBTP.

## Preset ekspor

Contoh perintah ke agent untuk project aktif

- “Render preview.” atau “Render preview resolusi penuh.”
- “Tambahkan sound design hybrid tanpa musik. Pertahankan visual.”
- “Export social.”, “Export master.” atau “Export social dan master.”

| Preset | Video H.264 | AAC jika ada |
|---|---|---|
| preview (review) | Maks. 720 × 1280 vertikal atau 1280 × 720 horizontal, target 3 Mbps | 128 kbps |
| social (final default) | Maks. 1080 × 1920 atau 1920 × 1080, yuv420p, target 10 Mbps | 192 kbps |
| master (atas permintaan) | Ukuran asli, CRF 16 atau salin H.264 berkualitas tinggi | 320 kbps |

Pertahankan persetujuan final, rasio, FPS dan durasi. Master adalah file distribusi berkualitas tinggi. Semua preset menggunakan fast start. Jalankan dari root dengan Node, ffmpeg dan ffprobe tersedia di PATH. Gunakan sumber asli yang cocok atau render Remotion ke file sementara unik di temp/. Hindari menjadikan preview kecil sebagai sumber final.

```powershell
$project = 'PRJ-002_VOLTIX-Energy-Drink'
$visual = "exports/$project/v001/$project.mp4"
node engine/export.mjs $project preview $visual
node engine/export.mjs $project social,master $visual --copy-master
```

Setiap pemanggilan membuat versi baru. Pilih `social` atau `master` sendiri bila hanya perlu satu hasil. Gunakan `--copy-master` hanya untuk master dari H.264 asli yang sudah memenuhi kualitas. Gunakan `--full` untuk preview ukuran sumber. Saat membuat visual dari awal, gunakan skala Remotion sesuai kebutuhan review atau render langsung dengan pengaturan preset untuk menghindari kompresi ganda.

## Preview di Windows

Buka PowerShell di root workspace. Jika FFmpeg belum dikenali setelah pemasangan WinGet, buka terminal baru.

```powershell
Set-Location -LiteralPath engine
npm.cmd run check
npx.cmd --no-install remotion compositions
npm.cmd run studio -- --no-open
```

Buka URL **Local** dari terminal, pilih **Studio-Render-Test**, lalu tekan spasi. Hentikan Studio dengan Ctrl+C. Remotion 4.0.551 dapat mendengarkan di antarmuka jaringan dan mengabaikan `--host`. Jalankan pada jaringan tepercaya dengan firewall yang membatasi akses masuk. Untuk tes tanpa sesi Studio, gunakan render CLI.

## Tes manual Remotion resolusi penuh dan pemeriksaan

Jalankan dari `engine/`. Contoh untuk tes tanpa suara ini menggunakan nomor berikutnya. Periksa ketersediaan nomor dan buat folder versi final lebih dahulu. Konfigurasi menolak penimpaan berkas hasil render.

```powershell
$preview = "../projects/PRJ-001_Studio-Render-Test/previews/preview-v003.mp4"
npx.cmd --no-install remotion render Studio-Render-Test "$preview" --codec=h264 --crf=16 --muted --concurrency=2 --hardware-acceleration=disable --is-production=false
```

Untuk ekspor yang disetujui, ikuti bagian Preset ekspor. Opsi `--muted` khusus video tanpa audio dan `--is-production=false` khusus pengujian. WebGL menggunakan ANGLE, sedangkan encoder H.264 pengujian memakai libx264 di CPU.

Periksa hasil tes yang tersedia dari `engine/`.

```powershell
$video = "../exports/PRJ-001_Studio-Render-Test/v001/PRJ-001_Studio-Render-Test.mp4"
ffprobe.exe -v error -count_frames -show_entries "stream=codec_type,codec_name,width,height,avg_frame_rate,nb_read_frames:format=format_name,duration,size" -of json "$video"
ffmpeg.exe -v error -xerror -nostdin -i "$video" -f null -
```

Target PRJ-001 adalah satu stream H.264, 1080 × 1920, 30 fps, 150 frame, 5 detik, tanpa audio. Preview v002 dan final v001 dirender terpisah. Frame hasil ekstraksi dan catatan pengukuran ada di `temp/` proyek.

## Narasi dan subtitle

| Mode di `voiceover.mode` | Alur kerja |
|---|---|
| `visual-first` | Default. Buat preview dan panduan waktu, lalu cocokkan rekaman tanpa memotong ucapan atau mengubah tempo tanpa izin. |
| `voiceover-first` | Siapkan naskah dan storyboard. Ukur rekaman sebelum mengunci timing. |
| `none` | Lewati narasi, transkripsi, dan subtitle otomatis. |

Gunakan rekaman VoiceStudio pilihan pengguna. Isi `voiceover.file` dengan `null` sampai dipilih, lalu gunakan path relatif seperti `assets/voiceover/narasi.wav`. Ekspor tanpa VO pada mode bernarasi memerlukan permintaan eksplisit.

Gunakan Whisper hanya jika perlu timestamp atau subtitle. Pilih model multilingual `small` dengan bahasa `id`. Katalog dapat diperiksa dari engine dengan `npx.cmd --no-install remotion whisper ls`. Model belum diunduh. Probe browser Chrome mendukung WebGPU. Pada Node.js, ONNX Runtime 1.24.3 gagal saat keluar setelah sesi WebGPU dilepas (0xC0000409). Parser SRT lulus uji, transkripsi rekaman belum diuji. Gunakan browser untuk uji berikutnya dengan sampel yang diizinkan.

## Versi yang diuji

- Windows 11 x64, Node.js 24.18.0, npm dan npx 11.16.0, Git 2.53.0.windows.1, FFmpeg dan FFprobe 9.1.
- React dan React DOM 19.3.1, TypeScript 7.1.2, Three.js 0.188.0 dan React Three Fiber 9.8.2. Fiber masih memanggil `THREE.Clock` yang sudah ditandai usang. Peringatan ini tidak menghentikan render. Animasi proyek menggunakan frame Remotion.
- Remotion, CLI, Three, Captions dan Whisper WebGPU 4.0.551, Transformers.js 4.2.0. Versi transitif tercatat di `engine/package-lock.json`. Dua override di `engine/package.json` menutup temuan audit pada `adm-zip` dan `sharp`.
- `.agents/skills/` memuat `video-production`, `ffmpeg`, `critique` dan `remotion-best-practices` 4.0.551. Panduan teknis sudah termasuk dalam skill resmi. Jika skill baru belum muncul di IDE, buka sesi agent baru.
