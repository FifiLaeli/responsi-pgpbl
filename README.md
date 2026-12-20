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
- **Profil Petugas**: Menampilkan identitas petugas, kendaraan, jadwal servis, ringkasan progres shift, serta tombol tutup/reset shift.
  `![Profil Petugas](docs/screenshots/profil-petugas.png)`
- **Daftar Kunjungan**: Pencarian klien/alamat, filter status (`Semua`, `Menunggu`, `Selesai`, `Kendala`), pengurutan rute otomatis, aksi cepat (`Selesai`, `Kendala`, telepon, WhatsApp), dan ekspor CSV.
  `![Daftar Kunjungan](docs/screenshots/daftar-kunjungan.png)`
- **Kunjungan Baru**: Form input data kunjungan, pemilih koordinat (`Pilih di peta` / `Lokasi saat ini`), prioritas, kategori, dan tag cepat.
  `![Kunjungan Baru](docs/screenshots/kunjungan-baru.png)`
- **Peta Rute**: Peta interaktif dengan nomor urut titik, jalur rute, filter status/tanggal, serta *bottom card* detail dan aksi kunjungan.
  `![Peta Rute](docs/screenshots/peta-rute.png)`
<img width="1906" height="1137" alt="Cuplikan layar 2026-12-20 225721" src="https://github.com/user-attachments/assets/43a40065-c6c5-48ff-b647-774550f3c3f2" />
<img width="411" height="908" alt="Cuplikan layar 2026-12-20 225655" src="https://github.com/user-attachments/assets/b1595be0-eabd-4f53-90f8-33824770d45d" />
<img width="426" height="905" alt="Cuplikan layar 2026-12-20 190427" src="https://github.com/user-attachments/assets/37b3c64a-2493-4250-ab44-176a181ec773" />
<img width="403" height="912" alt="Cuplikan layar 2026-12-20 190412" src="https://github.com/user-attachments/assets/60a0cef2-90a9-4097-a34e-88152bcb7eff" />
<img width="418" height="903" alt="Cuplikan layar 2026-12-20 190358" src="https://github.com/user-attachments/assets/c0a258b0-36e2-44b8-aef4-be4596e75093" />
<img width="422" height="903" alt="Cuplikan layar 2026-12-20 190125" src="https://github.com/user-attachments/assets/b794790a-e5b2-4a97-8f66-2db8eab08d48" />
