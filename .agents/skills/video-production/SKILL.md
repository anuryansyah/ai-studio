---
name: video-production
description: Gunakan untuk membuat atau melanjutkan project video Studio AI, menyusun storyboard, memasukkan VO VoiceStudio, membuat preview Remotion, merevisi scene dan mengekspor versi final.
---

# Produksi video

Ikuti AGENTS.md. Kerjakan sampai tahap yang diminta. Jika user hanya meminta script, berhenti setelah script.

1. Untuk project baru, pilih ID berikutnya dari projects/ dan exports/ sesuai AGENTS.md. Buat struktur minimum, brief dan project.json sesuai contoh di sana. Untuk revisi, pastikan ID dan versi, lalu baca konfigurasi, brief dan referensi project.
2. Ikuti voiceover.mode. Gunakan visual-first jika belum dipilih. Nilai file null tidak mengubah mode.
   - voiceover-first — Siapkan script dan storyboard. Jika belum ada VO, tunggu rekaman sebelum mengunci timeline. Ukur durasi dengan ffmpeg dan susun scene mengikuti ucapan.
   - visual-first — Susun visual lengkap dan brief/script.md berisi panduan narasi per rentang waktu. Setelah VO masuk, sesuaikan scene fleksibel dan buat preview baru. Jika durasi tetap terlewati, tawarkan pemendekan naskah atau perubahan durasi.
   - none — Lewati narasi, Whisper dan subtitle otomatis. Ikuti brief untuk teks, musik dan SFX.
3. Tautkan rekaman pilihan user melalui voiceover.file relatif terhadap project. Gunakan VoiceStudio dari user, tanpa Edge TTS. Gunakan Whisper hanya bila perlu timestamp atau subtitle. Periksa ulang sinkronisasi setelah VO berubah. Jangan potong atau ubah tempo ucapan tanpa izin.
4. Cek engine dan skill Remotion yang tersedia. Susun src/Composition.tsx dengan timeline berbasis frame. Gunakan Three.js hanya untuk 3D. Jika engine belum siap, laporkan kebutuhan yang spesifik dan lanjutkan bagian yang bisa dibuat.
5. Gunakan sound-design bila diperlukan. Buat previews/preview-vNNN.mp4 dengan preset preview dan nomor baru kecuali user menentukan resolusi lain. Gunakan critique sesuai batas AGENTS.md. Saat revisi pertahankan bagian yang sudah disetujui.
6. Ekspor setelah persetujuan atau perintah final. Pastikan sumber cocok dengan versi pilihan. Jika tidak bisa dipastikan, minta konfirmasi versi sebelum render. Untuk mode bernarasi, ekspor tanpa VO hanya jika diminta eksplisit.
7. Ikuti preset dan penomoran AGENTS.md serta helper di README. Gunakan visual asli untuk final, bukan preview yang diperkecil. Jalankan QC melalui ffmpeg. Laporkan ID, versi, lokasi, ukuran, hasil cek dan batasannya.
