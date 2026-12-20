# TitikAntar

Aplikasi mobile-first berbasis WebGIS untuk mendukung operasional kurir, pengantaran paket, dan kunjungan lapangan dengan visualisasi rute, manajemen status kunjungan, rekap harian, serta pencatatan profil petugas.

## Komponen Pembangun Produk
- **Framework & Bahasa**: Ionic Framework, Angular, TypeScript, HTML5, SCSS
- **Pemetaan & Geospasial**: Leaflet.js (visualisasi titik kunjungan, marker berurutan, polyline rute, dan pemilihan koordinat)
- **Manajemen Data & Integrasi**: `KunjunganService`, penyimpanan cloud (sinkronisasi data kunjungan & profil), ekspor CSV, dan integrasi tautan navigasi eksternal (Google Maps / WhatsApp)
- **Aset Visual**: Logo vektor SVG kustom (`logo-titikantar.svg`)

## Sumber Data
- **Data Operasional Kunjungan**: Input petugas lapangan (nama klien, alamat, kontak, tanggal, jam, koordinat, prioritas, kategori, alasan kendala, catatan, dan foto bukti) yang tersimpan di cloud
- **Data Profil & Shift Petugas**: Identitas petugas, wilayah operasional, jenis kendaraan, sisa muatan, jadwal servis, serta ringkasan durasi dan status shift
- **Peta Dasar & Rute**: Tile peta OpenStreetMap / citra satelit (via Leaflet) serta perhitungan jarak/estimasi waktu tempuh rute harian

## Tangkapan Layar Komponen Penting Produk

- **Beranda**: Ringkasan status shift & progres harian serta grid pintasan ke seluruh fitur utama.
  <img width="417" height="907" alt="Cuplikan layar 2026-12-20 224214" src="https://github.com/user-attachments/assets/bcade946-6749-4a42-be88-775826f205ee" />

- **Profil Petugas**: Menampilkan identitas petugas, kendaraan, jadwal servis, ringkasan progres shift, serta tombol tutup/reset shift.
<img width="412" height="906" alt="Cuplikan layar 2026-12-20 224223" src="https://github.com/user-attachments/assets/ae6d86b6-83a9-4a66-83d9-f9535ba4c65a" />

- **Daftar Kunjungan**: Pencarian klien/alamat, filter status (`Semua`, `Menunggu`, `Selesai`, `Kendala`), pengurutan rute otomatis, aksi cepat (`Selesai`, `Kendala`, telepon, WhatsApp), dan ekspor CSV.
<img width="407" height="907" alt="Cuplikan layar 2026-12-20 224304" src="https://github.com/user-attachments/assets/750e12a0-fa1a-4531-b4e2-a32cb0d4d87a" />

- **Kunjungan Baru**: Form input data kunjungan, pemilih koordinat (`Pilih di peta` / `Lokasi saat ini`), prioritas, kategori, dan tag cepat.
<img width="417" height="900" alt="Cuplikan layar 2026-12-20 224426" src="https://github.com/user-attachments/assets/0cd000ce-8eb1-4040-94b1-82d300f15d5b" />

- **Peta Rute**: Peta interaktif dengan nomor urut titik, jalur rute, filter status/tanggal, serta *bottom card* detail dan aksi kunjungan.
<img width="416" height="907" alt="Cuplikan layar 2026-12-20 224437" src="https://github.com/user-attachments/assets/4c4e7fb7-b61a-4a3d-aaf3-af2c1502b18a" />

  
