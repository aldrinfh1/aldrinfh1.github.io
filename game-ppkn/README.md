# Pancasila: The Consequence — Paket v8-FastTrack (Kampanye 10 Level + Asset Pack Awal)

### Pembaruan Utama di v8-FastTrack
* **Folder `assets/` Siap Pakai (Jalur Cepat):**
  * `assets/bg/*.png` — 6 latar cepat (Balai Joglo, Irigasi, Sekolah, Ruang Digital, Alun-Alun, TPS 3R).
  * `assets/chars/*.png` — 5 potret karakter (disusun dari Kenney Modular Characters; peci, hijab, topi, dan helm digambar sendiri) (`peci`, `hijab`, `cap`, `helmet`, `none`) yang juga muncul di kotak dialog Tahap 1.
  * `assets/items/*.png` — 17 ikon dokumen dan benda, digambar sendiri bergaya Kenney UI Pack
* **Mudah Diganti Aset Nyata:** Tinggal timpa berkas di folder `assets/` dengan PNG/SVG/WebP hasil unduhan (Kenney, Itch.io, OpenGameArt, atau ilustrasi kustom) memakai nama yang sama, atau tambahkan properti `asset` per karakter di `levels.js`.
* **Mode Kampanye 1–10 Tetap Aktif:** Tiga nilai (`Warga`, `Aturan`, `Ekonomi`) terakumulasi dari Level 1 hingga Level 10, dengan **Laporan Akhir & Refleksi** di Level 10.

### GUI Kenney UI Pack (CC0)
* Tombol, bingkai panel, meter, dan kartu pilihan memakai sprite 9-slice dari Kenney UI Pack (`assets/ui/*.png`) melalui `border-image` di `style.css`.
* Font antarmuka: Kenney Future Narrow (`assets/fonts`). Teks bacaan memakai font sistem agar mudah dibaca.
* Latar scene dibuat dari Kenney Foliage Pack. Lisensi: `assets/ui/LICENSE-Kenney-UI-Pack.txt`.
