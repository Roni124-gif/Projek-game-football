# Projek-game-football

Proyek permainan berbasis web. Sekarang berisi **Sovereign** — game simulasi geopolitik
(memimpin negara) yang telah diperbaiki dan disesuaikan untuk **mobile/HP**.

## Sovereign (versi V16 — Built for Phones)

Game sandbox geopolitik: memimpin salah satu dari **204 negara asli**, mengatur kebijakan
fiskal, bank sentral, manajemen kota, perdagangan, dan diplomasi. Model ekonomi nyata
(fungsi produksi Cobb-Douglas, kurva Phillips, hukum Okun) yang berjalan bulan demi bulan.
Gratis, tanpa akun, satu file HTML, bekerja offline.

### Perbaikan di V16 (mobile-first)

- **Bar navigasi bawah** di layar kecil (sidebar kiri diganti tab bar bawah, touch-friendly).
- **Transport cluster mengambang** (▶ / ▸|) untuk play & step dengan satu ibu jari.
- **Control berukuran jari**: tombol, slider, select minimal 44px; double-tap zoom dimatikan.
- **Safe-area insets** agar bar tidak tertutup notch/home indicator.
- **Dukungan landscape** untuk HP lanskap (peta tetap bisa dipakai).
- **Chip peringkat global** di Overview: peringkat output negaramu di antara 204 negara.
- Guide diperbarui dengan penjelasan layout V16.
- Simulasi **tidak diubah** — semua invarian engine (model produksi, migrasi save, dll.) tetap teruji.

### Membangun

```bash
cd sovereign
python3 src/build/build-v4.py && python3 src/build/build-v5.py && ... && python3 src/build/build-v16.py
python3 src/build/build-site.py        # assembled site at the repo root, play/ = game
```

### Menjalankan game

Buka `sovereign/play/index.html` di browser, atau jalankan server statis:

```bash
cd sovereign && python3 -m http.server 8000 --bind 0.0.0.0
# buka http://localhost:8000/play/
```

### Menjalankan tes

```bash
cd sovereign
for f in tests/check-*.cjs; do node "$f" || exit 1; done
```

### Struktur

- `sovereign/src/addons/` — addon JS per versi (`v16-addon.js` adalah peningkatan terbaru)
- `sovereign/src/build/` — script patch Python yang membangun HTML akhir
- `sovereign/dist/` — game yang sudah dibangun (`sovereign-v16.html`)
- `sovereign/tests/` — suite invarian engine yang dijalankan di Node vm sandbox

Lisensi: MIT (lihat `sovereign/LICENSE`).
