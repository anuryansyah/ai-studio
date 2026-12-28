---
name: ffmpeg
description: Gunakan untuk memeriksa media, mengambil frame atau audio, mengonversi file, membuat thumbnail, dan mengecek hasil ekspor Studio AI dengan FFmpeg atau ffprobe.
---

# Media dan pemeriksaan teknis

Untuk preset Studio AI ikuti README. Bandingkan ukuran, bitrate, jumlah frame, timestamp serta frame detail dan gerak antara sumber dan hasil. Untuk master salin-stream bandingkan hash dengan `-map 0:v -c:v copy -f hash -hash sha256 -`. Uji dekode penuh dengan `-xerror`. Pada audio hasil encode, periksa kanal, sample rate, bitrate dan jalankan `-af "silencedetect=n=-60dB:d=0.12,ebur128=peak=true:framelog=verbose" -f null -`. Cocokkan hening dengan brief dan target dari sound-design.

Ikuti AGENTS.md. Baca brief dan project.json. Pastikan input dan tujuan milik project aktif. Cek ketersediaan alat yang diperlukan dengan ffmpeg -version atau ffprobe -version.

Gunakan path dalam tanda kutip. Ganti placeholder berikut dengan path sebenarnya. Buat temp/ di project hanya untuk hasil antara. Gunakan nama unik dan -n agar file lama tetap aman.

- Metadata dan durasi termasuk VO
  ```
  ffprobe -v error -show_entries format=duration:stream=index,codec_type,codec_name,width,height,avg_frame_rate,duration -of json "<input>"
  ```
- Frame pada detik yang dipilih, misalnya 2,5 detik
  ```
  ffmpeg -n -i "<input>" -ss 2.5 -frames:v 1 "<project>/temp/frame-2500ms.png"
  ```
- Salinan audio untuk transkripsi jika diperlukan
  ```
  ffmpeg -n -i "<input>" -map 0:a:0 -ac 1 -ar 16000 "<project>/temp/vo-16k.wav"
  ```

Untuk konversi, pertahankan resolusi, FPS dan durasi kecuali brief meminta perubahan. Jangan ubah tempo VO tanpa izin. Periksa status proses dan buka hasil dengan ffprobe jika tersedia.

Saat QC, bandingkan ukuran, rasio FPS (pembilang dibagi penyebut), durasi dan track audio dengan target. Mode none masih bisa memiliki musik. Track audio saja tidak membuktikan VO terdengar atau sinkron. Laporkan selisih aktual dan pemeriksaan yang terlewat bila alat tidak tersedia.
