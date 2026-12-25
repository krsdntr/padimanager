# PadiManager v1.2.0

**PadiManager** adalah aplikasi manajemen pertanian padi modern berbasis **Progressive Web App (PWA)** offline-first yang membantu petani Indonesia mengelola siklus tanam, keuangan, cuaca, harga gabah, hingga diagnosis gejala di sawah secara praktis.

![PadiManager Banner](https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6)

## Fitur Unggulan

- **Offline-First PWA Nyata**: Precaching Workbox otomatis (`vite-plugin-pwa`), cache data cuaca & harga terakhir, indikator mode offline, serta siap dipasang di layar utama HP/desktop.
- **Multi-Petak & Konverter Satuan Lokal**: Kelola banyak petak sawah aktif sekaligus dengan dukungan metode **Tapin** & **Tabela**, serta konverter otomatis satuan **Ha, Bata/Ubin (14 m²), Are, Rantai, Bahu, dan m²**.
- **Jadwal Pintar & Peringatan Cuaca**: Jadwal perawatan otomatis berbasis HST (termasuk pupuk dasar SP-36, KCl, & cek BWD), deteksi tugas terlewat, ekspor massal `.ics`, serta lencana cuaca kontekstual (Open-Meteo) dengan tombol cepat geser jadwal `+1 Hari`.
- **Panel Harga Bapanas Live**: Data harga **GKP, GKG, Beras Medium, dan Beras Premium** langsung dari API resmi Bapanas v2 sesuai provinsi (bebas CORS, dengan cache offline), lengkap dengan label sumber transparan dan pencatatan harga lokal manual.
- **Jurnal Sawah & Rotasi Pestisida**: Dokumentasi kondisi tanaman + kompresi foto otomatis offline, tinggi air lahan, serta pelacak golongan bahan aktif (**IRAC / FRAC**) untuk mencegah resistensi hama.
- **Cek Gejala & Alat Bantu Lapangan**: Wizard diagnosis hama/penyakit/kekurangan hara offline, pencarian lintas gejala & nama lokal, **Kalkulator Tangki Semprot**, **BWD Digital**, dan **Kalkulator Bagi Hasil (Maro / Mertelu / Mrapat)**.
- **Keuangan & Analisis Nyata**: Pencatatan transaksi dengan Qty × harga satuan, edit transaksi, integrasi 1-klik dari tugas jadwal, ekspor **CSV**, salin ringkasan **WhatsApp**, serta analisis **Ton/Ha**, **HPP/kg (BEP)**, dan evaluasi otomatis berbasis data.
- **Privasi & Cadangan Aman**: Seluruh data tersimpan lokal di IndexedDB (v3) dengan validasi impor JSON atomik, pengingat cadangan rutin, dan tombol **Bagikan Cadangan** via Web Share API.

## Teknologi

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Vite 6
- **State & Storage**: Zustand, IndexedDB (`idb`)
- **PWA & API**: `vite-plugin-pwa` (Workbox), Open-Meteo, Bapanas Panel Harga v2 API
- **Visualisasi & Test**: Recharts, Lucide React, `date-fns`, Vitest

## Menjalankan Lokal

```bash
git clone https://github.com/krsdntr/padimanager.git
cd padimanager
npm install
npm run dev
```

## Skrip & Pengujian

```bash
npm run lint   # TypeScript typecheck (tsc --noEmit)
npm run test   # Unit tests (Vitest)
npm run build  # Build produksi + Service Worker PWA
```

## Lisensi

Distributed under the MIT License. Lihat file `LICENSE` untuk informasi lebih lanjut.

---
**PadiManager** — *Kelola Sawah Anda Lebih Cerdas & Mudah.*
Dibuat oleh **Krisdiantoro**.
