# e-RPM Pendidikan Islam Tahun 6

Aplikasi web untuk merekod Pentaksiran Bilik Darjah (PBD) bagi subjek Pendidikan Islam Tahun 6.
Data disimpan dalam Google Sheets dan boleh dikongsi antara semua guru.

---

## ⚙️ Persediaan Sebelum Deploy

### 1. Kemaskini URL Apps Script
Buka `src/App.tsx`, cari baris berikut dan gantikan dengan URL Google Apps Script anda:
```
const SCRIPT_URL = 'MASUKKAN_URL_APPS_SCRIPT_ANDA_DI_SINI';
```

### 2. Kemaskini Nama Repo GitHub
Buka `vite.config.ts`, gantikan nama repo jika berbeza:
```
const GITHUB_REPO_NAME = 'rpm-pi-tahun6';
```

---

## 🚀 Cara Deploy ke GitHub Pages

### Langkah 1 — Pasang semua pakej
```bash
npm install
```

### Langkah 2 — Hubungkan dengan GitHub
```bash
git init
git add .
git commit -m "e-RPM PI Tahun 6 - versi pertama"
git branch -M main
git remote add origin https://github.com/NAMA_PENGGUNA/rpm-pi-tahun6.git
git push -u origin main
```
> Gantikan `NAMA_PENGGUNA` dengan username GitHub anda

### Langkah 3 — Deploy
```bash
npm run deploy
```

### Langkah 4 — Aktifkan GitHub Pages
1. Buka repo di GitHub → **Settings** → **Pages**
2. Pilih branch: **gh-pages** → klik **Save**

### URL Aplikasi
```
https://NAMA_PENGGUNA.github.io/rpm-pi-tahun6/
```

---

## 🔄 Kemaskini Aplikasi (selepas sebarang perubahan)
```bash
git add .
git commit -m "penerangan perubahan"
git push
npm run deploy
```

---

## 📋 Struktur Fail Penting

| Fail | Fungsi |
|---|---|
| `src/App.tsx` | Antara muka utama React |
| `Code.gs` | Backend Google Apps Script |
| `vite.config.ts` | Konfigurasi build + GitHub Pages |
| `package.json` | Senarai pakej + skrip deploy |

---

## 🗄️ Struktur Google Sheets

Aplikasi akan mencipta dua helaian secara automatik:
- **Rekod** — semua data pentaksiran murid
- **Tajuk** — senarai Standard Kandungan / Tajuk mengikut bidang
