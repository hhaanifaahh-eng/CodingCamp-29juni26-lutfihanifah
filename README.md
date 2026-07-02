# Life Dashboard

Aplikasi web satu halaman yang menjadi pusat produktivitas harianmu. Dibangun murni dengan HTML, CSS, dan JavaScript vanilla — tanpa framework, tanpa dependensi.

![Light Theme](https://img.shields.io/badge/theme-light%20%7C%20dark-e91e8c?style=flat-square)
![Vanilla JS](https://img.shields.io/badge/built%20with-vanilla%20JS-f7df1e?style=flat-square&logo=javascript&logoColor=black)
![No Dependencies](https://img.shields.io/badge/dependencies-none-22c55e?style=flat-square)

---

## Fitur

### 🕐 Greeting Widget
- Menampilkan waktu dan tanggal saat ini secara real-time (diperbarui setiap menit)
- Sapaan otomatis berdasarkan waktu: *Good morning / afternoon / evening / night*
- Input nama pengguna yang disimpan di `localStorage`

### ⏱️ Focus Timer (Pomodoro)
- Hitungan mundur default 25 menit (teknik Pomodoro)
- Kontrol Start, Stop, dan Reset
- Durasi timer bisa dikustomisasi sesuai kebutuhan
- Notifikasi visual (animasi flash) dan suara (Web Audio API) saat timer selesai

### ✅ To-Do List
- Tambah, edit inline, dan hapus tugas
- Tandai tugas sebagai selesai dengan checkbox
- Data tugas tersimpan otomatis di `localStorage`

### 🔗 Quick Links
- Simpan tautan favorit dengan nama kustom
- Klik untuk membuka di tab baru
- Hapus tautan yang tidak dibutuhkan

### 🌙 Dark / Light Mode
- Toggle tema dengan satu klik
- Pilihan tema tersimpan di `localStorage`
- Tidak ada *flash of unstyled content* (FOUC) berkat preloader di `<head>`

---

## Struktur Proyek

```
life-dashboard/
├── index.html        # Struktur halaman & markup widget
├── css/
│   └── style.css     # Tema (CSS variables), layout grid, komponen
└── js/
    └── app.js        # Seluruh logika aplikasi (IIFE, modular)
```

---

## Cara Menjalankan

Tidak perlu build tool atau server khusus. Cukup buka file-nya langsung di browser:

```bash
# Klon atau unduh repositori, lalu buka:
open index.html
```

Atau gunakan ekstensi **Live Server** di VS Code untuk auto-reload saat development.

---

## Teknologi

| Teknologi | Keterangan |
|-----------|------------|
| HTML5 | Semantik (`<section>`, `<nav>`, `<main>`), aksesibilitas (`aria-label`) |
| CSS3 | CSS Custom Properties, CSS Grid, Flexbox, animasi keyframe |
| JavaScript (ES6+) | IIFE, `localStorage`, Web Crypto API, Web Audio API |

---

## Penyimpanan Data

Semua data pengguna disimpan di `localStorage` browser dengan key berikut:

| Key | Data |
|-----|------|
| `ld_userName` | Nama pengguna |
| `ld_theme` | Preferensi tema (`light` / `dark`) |
| `ld_tasks` | Array daftar tugas (JSON) |
| `ld_quickLinks` | Array quick links (JSON) |

Data tidak dikirim ke server manapun — semua tersimpan lokal di perangkatmu.

---

## Browser Support

Berjalan di semua browser modern yang mendukung:
- CSS Custom Properties
- `localStorage`
- Web Audio API
- `crypto.randomUUID()` (dengan fallback untuk browser lama)

---

## Lisensi

Bebas digunakan untuk keperluan belajar dan pengembangan pribadi.
