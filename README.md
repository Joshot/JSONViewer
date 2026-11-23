# JSONViewer — Modern JSON to Table Converter

Web app modern, minimalis, dan sangat cepat untuk mengubah data JSON menjadi tabel yang rapi, berwarna, dan mudah dibaca secara **100% Client-Side** (tidak ada data yang dikirim ke server/backend). Dilengkapi dengan fitur cerdas **Kesamaan Data (Similarity Marking)** untuk mendeteksi kesamaan parameter antar baris tanpa pernah menyembunyikan atau menghapus data.

---

## 🚀 Cara Install & Menjalankan

### Prasyarat
- Node.js (v18.17 atau lebih baru)
- npm

### 1. Masuk ke direktori project
```bash
cd Documents/GitHub/JSONViewer
```

### 2. Install dependensi
```bash
npm install
```

### 3. Jalankan server development
```bash
npm run dev
```
Buka browser dan akses [http://localhost:3000](http://localhost:3000) (atau port yang dialokasikan jika port 3000 sedang terpakai).

### 4. Menjalankan Unit Test (Vitest)
```bash
npm test
```
Seluruh 70 test di 6 test suite mencakup normalisasi, Level 1, Level 2, Level 3 Complete Linkage, serta Dataset A–F.

### 5. Menjalankan Linter (ESLint Flat Config)
```bash
npm run lint
```

### 6. Verifikasi Layout & Screenshot Otomatis (Playwright)
```bash
node scripts/verify-screenshots.mjs
```
Script ini menguji viewport 390px (Mobile), 768px (Tablet), dan 1280px (Desktop) baik di Light mode maupun Dark mode, memastikan tidak ada horizontal scrollbar yang bocor (`scrollWidth <= innerWidth`), dan menyimpan hasil screenshot ke direktori `docs/screenshots/`.

### 7. Build untuk Production
```bash
npm run build
npm start
```

---

## 🛠️ Mode Debug URL (`?debug=1`)
Untuk inspeksi mendalam terhadap cara algoritma menghitung kesamaan data, tambahkan query parameter `?debug=1` pada URL browser:
```
http://localhost:3000/?debug=1
```
Panel debug otomatis muncul di bawah tabel dan menampilkan:
- Jumlah total baris & kolom tabel.
- Daftar kolom yang dievaluasi vs kolom yang diabaikan.
- Nilai ambang batas (*threshold*) aktif.
- Rincian kolom identik (Level 1) dan kelompok kembar (Level 3).
- **Inspektor Nilai Sel Mentah vs `valueKey`**: memungkinkan pemilihan kolom untuk melihat perbandingan nilai asli (*raw value*) terhadap string kunci hashing yang digenerasi oleh sistem.

---

## ✨ Fitur Utama

### 1. Deteksi Tabel Otomatis (`detectTables.ts`)
- Menelusuri seluruh struktur JSON secara rekursif. Setiap *array of objects* otomatis dijadikan section tabel terpisah.
- Judul section = path data (misal: `ReturnMessage`, `data.items`).
- Warna aksen header berotasi dinamis (`indigo`, `emerald`, `amber`, `rose`, `sky`, `violet`).
- Root berupa array langsung menjadi tabel, root object tunggal menjadi tabel Key-Value 2 kolom, dan array nilai primitif menjadi tabel 1 kolom dengan indeks.
- Nilai primitif di level root (seperti `ReturnStatus: "Success"`) tampil sebagai kartu Info ringkas di atas tabel.

### 2. Smart Formatting Tanggal & Angka (`formatters.ts`, `detectType.ts`, `CellRenderer.tsx`)
- **Tanggal ISO**: Dideteksi menggunakan regex ISO 8601 ketat tanpa pergeseran hari (mencegah bug UTC drift). Nilai tengah malam diformat `19 Aug 2025` (EN) atau `19 Agu 2025` (ID); jika ada jam spesifik diformat `19 Aug 2025, 14:30`. Dilengkapi tooltip string asli.
- **Angka**: Format pemisah ribuan otomatis (`id-ID` menggunakan titik `289.800`, `en-US` menggunakan koma `289,800`). Angka desimal dipertahankan hingga 4 digit. Rata kanan dan font tabular monospace.
- **Pengecualian Kolom ID**: Kolom yang mengandung kata kunci seperti `No`, `Entry`, `Code`, `ID`, `Num` (misal: `GRPONo`, `DocEntryGRPO`, `ItemCode`) **tidak diberi pemisah ribuan** sehingga nomor dokumen tidak terpecah. Kata kunci ini dapat dikustomisasi dan di-toggle di Pengaturan.
- **Status Badge**: Kolom bernama status (`status`, `QCStatus`, dll.) otomatis diberi badge berwarna: Hijau (`OK`, `Success`, `Approved`, `Done`, `Active`, `Closed`), Merah (`Not OK`, `Failed`, `Error`, `Rejected`), Kuning (`Pending`, `Open`, `Waiting`), dan Netral.
- **String Angka**: String murni digit seperti `"251000814"` tetap ditampilkan rata kiri dengan font monospace.
- **Null & Missing Key**: `null` asli diberi badge abu-abu kecil, sedangkan key yang tidak ada di baris tersebut menampilkan tanda `—`.

### 3. Fitur Kesamaan Data yang Telah Direformasi (`lib/similarity.ts`)
Fitur ini **hanya menandai** data tanpa pernah menyembunyikan, menghapus, atau menggabungkan baris. Semua baris dan kolom tetap tampil utuh.
- **Prinsip Desain Minimalis**: 90% warna netral (slate), 1 warna aksen (indigo), hijau untuk exact match, amber untuk similaritas, dan rose untuk diff.
- **Level 1: Param Sama di Semua Baris**:
  - Kolom yang nilainya identik di 100% baris (minimal 2 baris data) diberi badge tanda `=` di header dan latar hijau sangat lembut (`bg-emerald-50/20`).
  - Nilai diambil melalui *direct property access* tanpa manipulasi path yang merusak nama kolom seperti `NoRetur/OOS`.
  - Panel ringkasan menampilkan daftar param dan nilainya. Kolom yang sama-sama bernilai `null` dipisahkan rapi ke sub-grup "Sama-sama kosong (null)".
  - Klik nama param di panel untuk scroll horizontal ke kolom tersebut di tabel disertai highlight animasi.
- **Level 2: Param Sama di Sebagian Baris (Nilai Berulang)**:
  - Nilai yang muncul berulang di 2 baris atau lebih.
  - **Default OFF**: Chip warna tidak memenuhi seluruh tabel secara default. Pengguna dapat mengaktifkannya via tombol *"Sorot Nilai Berulang"* atau mengklik sel tertentu untuk menyorot baris pasangannya.
- **Level 3: Baris Kembar / Hampir Kembar (Complete Linkage Clustering)**:
  - Menggunakan algoritma **Complete Linkage**: baris hanya bergabung ke kelompok jika memiliki kemiripan $\ge$ ambang batas dengan **seluruh anggota** kelompok tersebut (mencegah *transitive chain grouping*).
  - Normalisasi ambang batas internal konsisten (fraksi 0..1) terlepas dari input slider (50%–100%).
  - Denominator kesamaan dihitung dari kolom-kolom yang hadir pada baris tersebut (jika kolom kosong atau semua kolom diabaikan, skor kemiripan adalah 0, bukan 100%).
  - Penanda kelompok menggunakan **strip tipis 3px** di tepi kiri baris dan badge huruf (`A`, `B`...) di kolom KESAMAAN.
  - Badge `"Sama persis"` (hijau) untuk 100% identik dan `"Mirip N%"` (kuning) jika di atas ambang batas.
  - Klik tombol **[Bandingkan]** untuk membuka perbandingan detail di modal *RowCompare*.
- **Abaikan Kolom Unik**:
  - Deteksi otomatis kolom yang nilainya selalu unik (misal `GRPONo`, `DocEntryGRPO`) dengan saran satu-klik "Terapkan".
  - Sanitasi `localStorage`: data konfigurasi lama yang tersimpan divalidasi terhadap kolom tabel saat ini untuk mencegah bug peninggalan dataset lain.

### 4. Responsivitas Mobile-First
- Teruji di viewport 360px, 390px, 768px, 1024px, 1280px, dan 1440px.
- **Tabel**: Terbungkus card dengan horizontal scroll terisolasi (`overflow-x-auto`). Halaman web utama tidak pernah mengalami horizontal scrollbar bocor.
- **Sticky Columns**: Kolom `#` dan `KESAMAAN` tetap menempel di kiri dengan latar belakang solid (tidak tembus pandang saat sel lain bergeser di bawahnya).
- **Auto-Density**: Layar sempit (< 640px) otomatis mengaktifkan mode kerapatan *compact*.
- **Drawer Komparasi**: Modal *RowCompare* di mobile otomatis berubah menjadi full-screen sheet drawer dengan tombol tutup berukuran touch-friendly ($\ge 40$px).

---

## 📁 Struktur Folder

```
JSONViewer/
├─ docs/
│  └─ screenshots/               # Bukti screenshot Playwright di berbagai viewport & tema
├─ scripts/
│  └─ verify-screenshots.mjs     # Script otomatis pengujian responsive & screenshot
├─ src/
│  ├─ app/
│  │  ├─ layout.tsx              # Root layout + viewport metadata + font Inter/Mono
│  │  ├─ page.tsx                # Halaman utama & orchestrator seluruh tampilan
│  │  └─ globals.css             # Tailwind base & CSS variables dark mode
│  ├─ components/
│  │  ├─ Header.tsx              # Header brand, dark mode toggle, modal Settings
│  │  ├─ JsonInput.tsx           # Textarea JSON responsive, upload/drag-drop, quick actions
│  │  ├─ ViewTabs.tsx            # Tab navigasi: Tables | Tree | Raw | Compare JSON
│  │  ├─ TableSection.tsx        # Section pembungkus tabel dengan toolbar & debug panel
│  │  ├─ DataTable.tsx           # Tabel inti (sticky header/col, auto-compact, 3px strip)
│  │  ├─ DebugSimilarityPanel.tsx# Panel debug interaktif saat ?debug=1 aktif
│  │  ├─ CellRenderer.tsx        # Penampil nilai sel otomatis sesuai deteksi tipe
│  │  ├─ NestedCell.tsx          # Komponen expandable mini-table di dalam sel
│  │  ├─ ColumnToolbar.tsx       # Toolbar: search, show/hide kolom, density, export
│  │  ├─ RowCompare.tsx          # Full-screen sheet / modal perbandingan baris terpilih
│  │  ├─ JsonCompare.tsx         # Tab komparasi 2 JSON (A vs B)
│  │  ├─ TreeView.tsx            # Pohon JSON collapsible dengan copy path
│  │  ├─ RawView.tsx             # Penampil JSON pretty-print dengan syntax highlight
│  │  ├─ SimilarityPanel.tsx     # Panel ringkasan kesamaan (Level 1, Level 2, Level 3)
│  │  ├─ SimilarityToolbar.tsx   # Toolbar mode kesamaan, slider ambang, abaikan kolom, legenda
│  │  ├─ SimilarityBadge.tsx     # Badge kelompok (A, B..), sama persis/mirip, badge = dan ⊘
│  │  ├─ Badge.tsx               # Reusable status & info badge
│  │  ├─ Toast.tsx               # Toast notification manager
│  │  └─ ThemeProvider.tsx       # Next-themes client wrapper
│  ├─ lib/
│  │  ├─ parseJson.ts            # Safe JSON parse dengan ekstraksi posisi baris & kolom
│  │  ├─ deepParse.ts            # Logika recursive parse JSON di dalam string (multi-level)
│  │  ├─ detectTables.ts         # Deteksi rekursif array of objects & info cards
│  │  ├─ detectType.ts           # Deteksi tipe per nilai (date ISO, status, number, dsb.)
│  │  ├─ formatters.ts           # Formatter tanggal (tanpa UTC drift) & angka (ID/EN)
│  │  ├─ diff.ts                 # Logika perbandingan baris, deep diff, & JSON A vs B
│  │  ├─ similarity.ts           # Algoritma kesamaan data (Complete Linkage, type prefix, Level 1–3)
│  │  ├─ export.ts               # Ekspor data ke CSV dan Excel (.xlsx)
│  │  └─ sample.ts               # Data contoh SAP PO/GRPO
│  ├─ hooks/
│  │  ├─ useLocalSettings.ts     # Hook sinkronisasi pengaturan ke localStorage
│  │  └─ useSimilarity.ts        # Hook komputasi kesamaan data per tabel + sanitasi localStorage
│  ├─ types/
│  │  └─ index.ts                # Definisi tipe TypeScript aplikasi
│  └─ __tests__/
│     ├─ formatters.test.ts      # Unit test untuk tanggal, angka, & pengecualian ID
│     ├─ detectType.test.ts      # Unit test deteksi ISO regex, status, tipe
│     ├─ deepParse.test.ts       # Unit test deep parse JSON berlapis
│     ├─ diff.test.ts            # Unit test row compare & JSON diff
│     ├─ similarity.test.ts      # Unit test kesamaan data dasar
│     └─ lib/__tests__/similarity.test.ts # Test suite komprehensif Dataset A–F & edge cases
├─ eslint.config.mjs
├─ README.md
├─ package.json
├─ tsconfig.json
└─ tailwind.config.ts
```

---

## 📸 Bukti Verifikasi Visual
Screenshot hasil eksekusi pengujian Playwright tersimpan di:
- `docs/screenshots/mobile-390-light.png`
- `docs/screenshots/mobile-390-dark.png`
- `docs/screenshots/tablet-768-light.png`
- `docs/screenshots/tablet-768-dark.png`
- `docs/screenshots/desktop-1280-light.png`
- `docs/screenshots/desktop-1280-dark.png`
- `docs/screenshots/dataset-a-table.png`
