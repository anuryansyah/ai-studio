---
name: sound-design
description: Gunakan untuk merancang suara Studio AI, memilih aset, menyintesis SFX dan ambience, menyelaraskan cue dengan animasi serta mencampur dan menilai audio video.
---

# Hybrid Sound Design

Ikuti tahap dan versi dari `video-production`. Baca brief, storyboard, project.json dan timeline aktual. Periksa audio yang sudah ada. Tinjau video dan tandai per adegan frame pemicu, arah gerak, durasi, intensitas, sumber dan ruang hening. Hitung detik dari frame/FPS. Tempatkan puncak suara pada aksi dan mulai antisipasi sebelumnya. Pertahankan visual yang sudah disetujui.

## Pilihan sumber

- Baca `audio.mode` dan sakelar `music`, `sfx`, `ambience`. Hormati nilai false. VO terpisah. Tanpa konfigurasi pertahankan perilaku lama. Untuk permintaan sound design baru tanpa pilihan mode gunakan hybrid.
- `none` melewati ketiga lapisan. `local` hanya aset lokal. `procedural` hanya sintesis lokal. `hybrid` memilih sesuai kebutuhan, utamakan lokal dan lengkapi dengan sintesis atau efek publik.
- Cari di `assets/audio/{music,sfx,ambience,generated}/` lalu `projects/<project>/assets/{music,sfx,ambience,voiceover}/`. Gunakan langsung, jangan ubah sumber atau mengambil aset project lain tanpa izin. Periksa WAV, MP3, AAC, FLAC atau OGG dengan ffprobe. Simpan olahan sementara di temp/ project.
- Dalam hybrid, bila aset lokal kurang, periksa halaman asli tiap SFX atau ambience publik, misalnya Freesound. Utamakan CC0 atau domain publik terverifikasi. Pastikan izin sesuai penggunaan termasuk komersial bila relevan. Catat nama file, URL, pembuat, lisensi beserta tautan dan atribusi di satu SOURCES.md project. Penuhi atribusi. Lewati lisensi meragukan, NC untuk komersial dan sumber yang memerlukan bypass, scraping terlarang atau API berbayar. Gunakan sintesis bila akses gagal.
- Musik hanya atas permintaan brief atau user, dari koleksi lokal berizin atau karya user. Komposisi instrumental lokal orisinal hanya atas permintaan eksplisit. Jangan unduh musik atau merekonstruksi lagu komersial.

## Sintesis dan mixing

Gunakan Node atau FFmpeg dengan seed tetap. Bangun hanya cue yang diperlukan. Untuk whoosh, angin dan sweep, gerakkan cutoff noise dan stereo mengikuti kamera. Untuk impact dan rumble, turunkan pitch sinus cepat dan tambahkan harmonik agar terdengar di ponsel. Untuk riser, hum dan listrik gunakan modulasi frekuensi dan pulsa noise pendek. Tetes air memakai chirp naik singkat, shimmer memakai resonansi logam tak harmonis dengan decay berbeda. Gunakan delay tipis jika perlu.

Pisahkan ambience kontinu, gerak, transien dan ekor. Atur gain per cue, fade masuk dan keluar, serta jeda sebelum klimaks. Jaga bass di tengah. Gunakan `ffmpeg` untuk filter, volume automation, amix dan pengecekan. Bila ada VO, pertahankan dialog di depan, turunkan latar saat ucapan dengan keyframe gain atau sidechaincompress lalu pulihkan perlahan. Periksa mono dan stereo. Simpan mix lengkap sepanjang video di project dengan path relatif `audio.mix` bila memakai helper ekspor. Jika sumber sudah bersuara, pertahankan trek relevan dalam mix, periksa sebelum mengganti.

Mulai pada stereo 48 kHz, sekitar −16 hingga −14 LUFS dan maksimum −1 dBTP setelah AAC. Pertahankan dinamika adegan tenang. Periksa hasil encode dengan `ffmpeg` dan nilai bersama gambar melalui `critique`. Laporkan sumber, cue utama, hasil ukur dan batas review.
