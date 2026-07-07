# LIMI - Sistem Arsip Digital YAPIDH

Aplikasi web (HTML/CSS/JS murni, tanpa framework) dengan halaman:

**Autentikasi:**
1. `index.html` — Login
2. `register.html` — Daftar Akun
3. `forgot-password.html` — Lupa Password

**Setelah login:**
4. `beranda.html` — Beranda (statistik & grafik jumlah arsip)
5. `arsip-kategori.html` — Daftar folder per kategori arsip (Aktif/Inaktif/Vital/Dinamis/Statis)
6. `arsip-dokumen.html` — Daftar dokumen dalam satu folder + upload/lihat/download/hapus file
7. `pegawai.html` — Data Pegawai (CRUD)
8. `siswa.html` — Data Siswa (CRUD)
9. `pengaturan.html` — Pengaturan sistem (nama sekolah, bahasa)

> **PENTING**: Update ini menambah banyak fitur baru (arsip dengan upload file, data pegawai,
> data siswa, statistik). Kamu **wajib mengulangi Bagian 1 (Google Apps Script)** di bawah ini
> dengan kode `Code.gs` yang baru — kode lama tidak mendukung fitur-fitur ini.

## ⚠️ Catatan penting soal "database Excel"

**GitHub Pages adalah hosting statis** — artinya ia hanya bisa menyajikan file HTML/CSS/JS,
dan **tidak bisa menjalankan server/database sendiri**. Karena itu, file Excel biasa **tidak bisa**
dibaca-tulis langsung dari sana secara aman dan real-time.

Solusi paling dekat dengan "Excel", **gratis**, dan benar-benar bisa **menyimpan data (nama, email,
username, password)** dari banyak pengguna adalah **Google Spreadsheet**, yang kita jadikan
"database" lewat **Google Apps Script** sebagai jembatan API-nya. Cara pakainya sama seperti Excel
(baris & kolom), gratis, dan bisa diakses dari GitHub Pages.

> Kalau kamu tetap ingin memakai file `.xlsx` asli, itu hanya bisa dilakukan kalau datanya statis
> (tidak berubah, dibaca sekali saat load) — tidak cocok untuk sistem login yang butuh menyimpan
> user baru. Jadi rekomendasi saya adalah pakai Google Sheets seperti di bawah ini.

---

## Bagian 0 — Menyiapkan Folder Google Drive (untuk simpan file arsip)

Fitur upload file (PDF, Word, Excel, dll di menu Arsip) disimpan di **Google Drive**, karena
Google Sheets hanya bisa menyimpan data teks/angka, bukan file.

1. Buka [Google Drive](https://drive.google.com), buat folder baru, beri nama misalnya
   **LIMI Arsip**.
2. Buka folder tersebut, lihat URL di address bar, formatnya seperti ini:
   ```
   https://drive.google.com/drive/folders/1AbCdEfGhIjKlMnOpQrStUvWxYz1234
   ```
3. Copy bagian ID setelah `/folders/` (contoh: `1AbCdEfGhIjKlMnOpQrStUvWxYz1234`). ID ini akan
   dipakai di langkah berikutnya (`DRIVE_FOLDER_ID`).

## Bagian 1 — Menyiapkan "Database" (Google Sheets + Apps Script)

1. Buka [Google Sheets](https://sheets.google.com), buat spreadsheet baru, beri nama misalnya
   **LIMI Database**.
2. Di menu atas klik **Extensions / Ekstensi → Apps Script**.
3. Akan terbuka editor kode. Hapus semua isi default (`function myFunction() {}`), lalu **copy-paste**
   seluruh isi file [`google-apps-script/Code.gs`](google-apps-script/Code.gs) dari folder proyek ini
   ke editor tersebut.
4. Di baris paling atas Code.gs, cari:
   ```js
   const DRIVE_FOLDER_ID = "PASTE_ID_FOLDER_GOOGLE_DRIVE_DI_SINI";
   ```
   Ganti dengan ID folder dari **Bagian 0** langkah 3, contoh:
   ```js
   const DRIVE_FOLDER_ID = "1AbCdEfGhIjKlMnOpQrStUvWxYz1234";
   ```
5. Klik ikon **Save (disket)**.
6. Klik tombol **Deploy → New deployment**.
   - Klik ikon gear ⚙️ di samping "Select type", pilih **Web app**.
   - Description: bebas, misal "LIMI API".
   - **Execute as**: `Me`.
   - **Who has access**: `Anyone`.
   - Klik **Deploy**.
7. Google akan minta izin akses (Authorize access) — pilih akun Google kamu, klik **Advanced/Lanjutan**
   lalu **Go to (nama project) (unsafe)**, lalu **Allow/Izinkan**. Ini normal karena scriptnya buatan
   sendiri. Izin ini juga mencakup akses ke Google Drive (untuk menyimpan file arsip).
8. Setelah deploy selesai, kamu akan mendapat **Web app URL**, contohnya:
   ```
   https://script.google.com/macros/s/AKfycbxxxxxxxxxxxxxxxxxxxxxx/exec
   ```
   **Copy URL ini**, akan dipakai di langkah berikutnya.
9. Sheet-sheet berikut akan **otomatis dibuat** di spreadsheet kamu begitu fitur terkait dipakai
   pertama kali: `Users`, `Arsip`, `Pegawai`, `Siswa`, `Settings`. Tidak perlu dibuat manual.

> Setiap kali kamu **mengubah kode Code.gs**, kamu harus **Deploy → Manage deployments → Edit (ikon pensil)
> → Version: New version → Deploy** supaya perubahan aktif.

---

## Bagian 2 — Menyiapkan Project di VS Code

1. Install [Visual Studio Code](https://code.visualstudio.com/) kalau belum ada.
2. Install extension **Live Server** (by Ritwick Dey) dari tab Extensions (ikon kotak di sidebar kiri,
   cari "Live Server", klik Install).
3. Buka folder project ini di VS Code: **File → Open Folder** → pilih folder `limi-app`.
4. Buka file `config.js`, ganti baris:
   ```js
   const API_URL = "PASTE_URL_GOOGLE_APPS_SCRIPT_DI_SINI";
   ```
   dengan URL Web App dari Bagian 1 langkah 8, contoh:
   ```js
   const API_URL = "https://script.google.com/macros/s/AKfycbxxxxx/exec";
   ```
5. Simpan file (Ctrl+S).
6. Klik kanan pada `index.html` di VS Code → **Open with Live Server**. Browser akan terbuka otomatis
   dan kamu bisa mencoba Daftar → Login → Lupa Password.

---

## Bagian 3 — Upload ke GitHub & Aktifkan GitHub Pages (Hosting Gratis)

1. Buat akun di [github.com](https://github.com) kalau belum punya.
2. Klik tombol **+** di kanan atas → **New repository**. Beri nama misal `limi-app`, pilih **Public**,
   klik **Create repository**.
3. Di VS Code, buka **Terminal → New Terminal**, lalu jalankan perintah berikut satu per satu
   (ganti `USERNAME` dengan username GitHub kamu):
   ```bash
   git init
   git add .
   git commit -m "Initial commit - LIMI app"
   git branch -M main
   git remote add origin https://github.com/USERNAME/limi-app.git
   git push -u origin main
   ```
   *(Kalau `git` belum terpasang, install dulu dari [git-scm.com](https://git-scm.com/downloads),
   lalu login ke GitHub via VS Code saat diminta.)*
4. Buka repository kamu di GitHub, klik tab **Settings → Pages** (di sidebar kiri).
5. Pada **Branch**, pilih `main` dan folder `/ (root)`, klik **Save**.
6. Tunggu 1-2 menit, lalu refresh halaman — akan muncul link seperti:
   ```
   https://USERNAME.github.io/limi-app/
   ```
   Itulah link aplikasi LIMI kamu yang sudah online dan gratis!

---

## Struktur Folder

```
limi-app/
├── index.html                 # Login
├── register.html              # Daftar Akun
├── forgot-password.html       # Lupa Password
├── beranda.html                # Beranda + statistik (setelah login)
├── arsip-kategori.html         # Daftar folder per kategori arsip
├── arsip-dokumen.html          # Daftar dokumen dalam 1 folder + tambah/lihat/hapus
├── pegawai.html                 # Data Pegawai
├── siswa.html                   # Data Siswa
├── pengaturan.html              # Pengaturan sistem
├── style.css                     # Semua styling
├── config.js                     # URL API Google Apps Script (WAJIB diisi)
├── arsip-config.js               # Daftar kategori & folder arsip + field masing-masing
├── api.js                        # Helper pemanggilan API + convert file ke base64
├── layout.js                     # Sidebar, topbar, modal konfirmasi, toast, dropdown akun
├── login.js / register.js / forgot-password.js
├── beranda.js / arsip-kategori.js / arsip-dokumen.js / pegawai.js / siswa.js / pengaturan.js
├── google-apps-script/
│   └── Code.gs                   # Backend lengkap (Sheets + Drive) untuk di-paste ke Apps Script
└── README.md
```

## Cara Kerja Alur Aplikasi

- **index.html (Login)** → klik "Belum punya akun? Daftar di sini" → `register.html`
- **register.html (Daftar)** → klik "Sudah punya akun? Login di sini" → kembali ke `index.html`
- **index.html** → klik "Lupa Password?" → `forgot-password.html`
- **forgot-password.html** → setelah reset berhasil → otomatis kembali ke `index.html`
- **index.html** → login berhasil → `beranda.html`
- **Sidebar → Arsip → (mis. Aktif)** → `arsip-kategori.html?kategori=aktif` (daftar folder: Nilai,
  Absensi, Soal Ulangan)
- **Klik folder (mis. Nilai)** → `arsip-dokumen.html?kategori=aktif&folder=nilai` (daftar dokumen +
  tombol Tambah, Lihat, Download, Hapus)
- **Klik "Keluar"** (sidebar) → muncul pop-up konfirmasi → jika "Ya" → kembali ke `index.html`
- **Klik nama/avatar "Administrator"** (pojok kanan atas) → dropdown info akun (nama, username, email)

## Menyesuaikan Kategori/Folder Arsip

Struktur folder arsip (Aktif → Nilai/Absensi/Soal Ulangan, dst) diatur di satu file saja:
`arsip-config.js`. Kalau nanti mau menambah/mengubah/menghapus folder, cukup edit objek
`ARSIP_CONFIG` di file itu — halaman arsip akan otomatis menyesuaikan, termasuk field "Status"
(diisi `statusOptions: [...]` kalau folder itu butuh status, atau `null` kalau tidak perlu).

## Catatan Keamanan

Untuk kebutuhan belajar/skala kecil, password disimpan apa adanya di Google Sheets. **Ini belum
aman untuk aplikasi produksi/nyata** (data pengguna sensitif). Kalau nanti mau dikembangkan lebih
jauh, pertimbangkan hashing password (misalnya dengan library seperti bcrypt di backend yang lebih
proper) atau pindah ke layanan backend khusus seperti Firebase Authentication / Supabase (keduanya
juga punya tier gratis).

## Catatan soal File Arsip (PDF, Word, dll)

- File yang di-upload di menu Arsip disimpan di folder Google Drive yang kamu tentukan di
  `DRIVE_FOLDER_ID` (Bagian 0), dengan akses "siapa saja yang punya link bisa lihat".
- Tombol **👁️ Lihat** membuka file di tab baru Chrome lewat preview Google Drive (bisa dilihat
  langsung untuk PDF/gambar, atau diunduh untuk file lain seperti Word/Excel).
- Tombol **⬇️ Download** mengarahkan langsung ke link unduhan Google Drive.
- Ukuran file dibatasi maksimal **15MB** per dokumen (bisa diubah di `arsip-dokumen.js`, cari
  `15 * 1024 * 1024`).
- Field "Status" pada form tambah arsip otomatis muncul/hilang sesuai folder — sudah diatur supaya
  folder yang butuh status kerja (mis. Surat Masuk/Keluar) menampilkannya, sedangkan folder arsip
  permanen (mis. Ijazah, Dokumentasi Kegiatan) tidak menampilkannya. Ini bisa kamu ubah di
  `arsip-config.js`.

## Troubleshooting

- **"Gagal terhubung ke server"**: pastikan `API_URL` di `config.js` sudah benar dan deployment
  Apps Script sudah "Anyone" access.
- **Perubahan Code.gs tidak terasa**: jangan lupa buat **New version** setiap deploy ulang (lihat
  Bagian 1).
- **Data tidak muncul di Sheet**: cek sheet bernama "Users"/"Arsip"/"Pegawai"/"Siswa" — akan
  otomatis terbuat setelah ada aksi pertama (register/tambah data).
- **File gagal diupload / error saat tambah arsip**: pastikan `DRIVE_FOLDER_ID` di `Code.gs` sudah
  diisi dengan benar (Bagian 0) dan kamu sudah mengizinkan akses Drive saat proses Deploy
  (Authorize access).
- **Sidebar tidak menampilkan nama sekolah yang benar**: buka halaman Pengaturan sekali agar nama
  sekolah tersimpan ke penyimpanan lokal browser (localStorage).
