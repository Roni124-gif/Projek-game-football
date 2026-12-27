# Projek-game-football

Proyek permainan berbasis web. Sekarang berisi **Sovereign** — game simulasi geopolitik
(memimpin negara) yang telah diperbaiki dan disesuaikan untuk **mobile/HP**.

## Sovereign (versi V17 — Game Shell)

Game sandbox geopolitik: memimpin salah satu dari **204 negara asli**, mengatur kebijakan
fiskal, bank sentral, manajemen kota, perdagangan, dan diplomasi. Model ekonomi nyata
(fungsi produksi Cobb-Douglas, kurva Phillips, hukum Okun) yang berjalan bulan demi bulan.
Gratis, tanpa akun, satu file HTML, bekerja offline.

### Perbaikan di V17 (game shell — tampilan & rasa layaknya game)

- **Layar judul game** — logo ♜ besar, judul SOVEREIGN, tombol **▶ Start**, dan **Continue**
  jika ada save, sebelum memilih negara.
- **HUD game** — header sekarang menampilkan bendera negara, nama pemimpin (President /
  Prime Minister / Leader sesuai institusi), dan **TURN** beserta tanggal, dengan animasi
  pulse saat waktu berjalan.
- **NEXT TURN** — tombol besar di footer panel untuk maju satu bulan, mudah dijangkau.
- **Card ala game** — blok panel, stat, event, policy, dan mode difficulty diberi gaya game
  (border gold, shadow, header strip, tombol gradien dengan efek tekan).
- **Mobile tetap dijaga** — bottom tab bar, transport cluster, control sentuh, dan
  safe-area dari V16; tata letak HP diperbaiki agar header yang lebih tinggi tidak
  menindih peta.
- Simulasi **tidak diubah** — semua invarian engine (model produksi, migrasi save, dll.)
  tetap teruji (20 check PASS).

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
