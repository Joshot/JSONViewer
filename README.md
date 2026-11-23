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

### 4. Menjalankan Unit Test
```bash
npm test
```

### 5. Build untuk Production
```bash
npm run build
npm start
```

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

### 3. Fitur Kesamaan Data (Similarity Marking) (`lib/similarity.ts`)
Fitur ini **hanya menandai** data tanpa pernah menyembunyikan, menghapus, atau menggabungkan baris. Semua baris dan kolom tetap tampil utuh.
- **Toggle Mode Kesamaan**: Switch utama di toolbar tabel (default: ON).
- **Level 1: Param Sama di Semua Baris**:
  - Kolom yang nilainya identik di 100% baris diberi badge `=` di header dan sel berlatar hijau tipis.
  - Panel ringkasan menampilkan daftar param dan nilainya (misal `PONo = 251000814`, `UoM = PCS`, `PODate = 08 Apr 2025`).
  - Kolom yang sama-sama bernilai `null` dipisahkan rapi ke sub-grup "Sama-sama kosong (null)".
  - Klik nama param di panel untuk scroll horizontal ke kolom tersebut di tabel disertai animasi highlight (flash).
- **Level 2: Param Sama di Sebagian Baris (Nilai Berulang)**:
  - Nilai yang muncul berulang di 2 baris atau lebih (tetapi tidak semua baris) diberi chip warna dari palet 8 warna lembut.
  - Hover sel menampilkan tooltip: *"Nilai ini sama dengan baris #1, #2"*.
  - Klik sel berulang untuk menyorot seluruh baris pasangannya di kolom tersebut.
- **Level 3: Baris Kembar / Hampir Kembar**:
  - Algoritma pengelompokan (*connected components*) dengan slider ambang kemiripan 50%–100% (default 90%).
  - Setiap kelompok diberi kode huruf (`A`, `B`, `C`...) dan strip warna di tepi kiri baris (aman untuk buta warna).
  - Badge `"Sama persis"` (hijau) untuk baris 100% identik dan `"Mirip N%"` (kuning) jika kurang dari 100%.
  - Tooltip badge menunjukkan detail perbedaan (misal *"Beda di: GRPONo, DocEntryGRPO"*).
  - Klik badge untuk scroll langsung ke baris pasangannya.
  - Kartu kelompok di panel ringkasan dilengkapi tombol **[Bandingkan]** untuk membuka modal komparasi baris (RowCompare) secara otomatis.
- **Abaikan Kolom Unik**:
  - Deteksi otomatis kolom yang nilainya selalu unik (misal `GRPONo`, `DocEntryGRPO`) dengan saran satu-klik "Terapkan".
  - Dropdown multi-select untuk memilih kolom apa pun yang ingin diabaikan dalam perhitungan Level 3.
  - Kolom yang diabaikan diberi badge `⊘` abu-abu.
  - Pilihan kolom diabaikan tersimpan persisten per tabel di `localStorage`.
- **Urutkan per Kelompok**:
  - Toggle untuk merapikan baris sekelompok saling berdekatan (kelompok terbanyak di posisi atas), lalu baris tanpa kelompok.
- **Modal Legenda**:
  - Tombol info untuk membuka penjelasan lengkap arti setiap simbol (`=`, chip warna, huruf kelompok, `⊘`).

### 4. Auto Deep-Parse JSON di dalam String (`deepParse.ts`)
- Otomatis mengurai string hasil `JSON.stringify` (termasuk yang berlapis ganda/tiga) hingga maksimal 5 level.
- Sel yang berhasil di-parse diberi badge kecil `parsed`.
- Mengembang menjadi nested table interaktif atau key-value list yang collapsible di dalam sel.

### 5. Interaktivitas Tabel Penuh (`DataTable.tsx`, `ColumnToolbar.tsx`)
- Header sticky saat scroll dan kolom pertama (# nomor, checkbox, badge kesamaan) sticky di sisi kiri.
- Sorting tri-state (asc → desc → reset) pada setiap kolom.
- Pencarian global di seluruh baris + filter per kolom individual.
- Pemilih show/hide kolom dengan tombol "Semua" dan "Kosongkan".
- Toggle **"Highlight Kolom Beda"**: kolom yang nilainya bervariasi antar baris diberi aksen warna, sementara kolom yang nilainya identik di semua baris diredupkan.
- Density toggle: *Comfortable* (`px-3 py-2`) vs *Compact* (`px-2.5 py-1`).
- Pagination cerdas: 50, 100, 250, atau Semua baris per halaman.

### 6. Perbandingan Antar Baris (`RowCompare.tsx`, `diff.ts`)
- Centang 2 atau lebih baris untuk memunculkan floating action bar.
- Modal drawer perbandingan baris vs baris: sel berbeda di-highlight kuning lembut.
- Deep comparison pada field object atau JSON-in-string yang telah di-parse (misal: `Meta.tags`).
- Filter cepat: "Hanya yang Berbeda" atau "Hanya yang Sama".

### 7. Perbandingan Dua JSON (`JsonCompare.tsx`)
- Tab "Compare JSON" berdampingan (JSON A vs JSON B).
- Diff detail: Ditambah (hijau), Dihapus (merah), Berubah (kuning: `A → B`), dan Sama (abu-abu).
- Opsi pencocokan baris array of objects berdasarkan key unik (misal `GRPONo`) atau indeks baris.
- Ringkasan statistik jumlah perubahan.

### 8. Multi View & Ekspor
- **Tree View**: Pohon JSON hierarki collapsible dengan syntax highlighting warna dan klik untuk salin path (`ReturnMessage[0].Quantity`).
- **Raw View**: JSON pretty-print dengan tombol Copy.
- **Ekspor Data**: Copy as CSV, Download CSV, dan Download Excel (.xlsx) mengikuti kolom yang sedang aktif dan hasil filter saat ini.

### 9. Pengaturan Tersimpan di Browser (`useLocalSettings.ts`)
- Bahasa tanggal (ID / EN)
- Format angka (ID / EN)
- Toggle pengecualian kolom ID + kustomisasi kata kunci
- Toggle auto-parse JSON-string
- Toggle kerapatan (density)
- Toggle tema gelap / terang (Dark Mode)
- Seluruh pengaturan tersimpan persisten di `localStorage`.

---

## 📁 Struktur Folder

```
JSONViewer/
├─ src/
│  ├─ app/
│  │  ├─ layout.tsx              # Root layout + font Inter/Mono + ThemeProvider
│  │  ├─ page.tsx                # Halaman utama & orchestrator seluruh tampilan
│  │  └─ globals.css             # Tailwind base & CSS variables dark mode
│  ├─ components/
│  │  ├─ Header.tsx              # Header brand, dark mode toggle, modal Settings
│  │  ├─ JsonInput.tsx           # Textarea JSON, upload/drag-drop, quick actions
│  │  ├─ ViewTabs.tsx            # Tab navigasi: Tables | Tree | Raw | Compare JSON
│  │  ├─ TableSection.tsx        # Section pembungkus 1 tabel dengan toolbar & panel kesamaan
│  │  ├─ DataTable.tsx           # Tabel inti (sticky header/col, sort, filter, similarity marks)
│  │  ├─ CellRenderer.tsx        # Penampil nilai sel otomatis sesuai deteksi tipe
│  │  ├─ NestedCell.tsx          # Komponen expandable mini-table / key-value di dalam sel
│  │  ├─ ColumnToolbar.tsx       # Toolbar: search, show/hide kolom, density, export
│  │  ├─ RowCompare.tsx          # Modal perbandingan baris terpilih (diff highlight)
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
│  │  ├─ similarity.ts           # Logika kesamaan data (normalize, valueKey, Level 1, 2, 3)
│  │  ├─ export.ts               # Ekspor data ke CSV dan Excel (.xlsx)
│  │  └─ sample.ts               # Data contoh SAP PO/GRPO (4 baris untuk uji kesamaan)
│  ├─ hooks/
│  │  ├─ useLocalSettings.ts     # Hook sinkronisasi pengaturan ke localStorage
│  │  └─ useSimilarity.ts        # Hook komputasi kesamaan data per tabel
│  ├─ types/
│  │  └─ index.ts                # Definisi tipe TypeScript aplikasi
│  └─ __tests__/
│     ├─ formatters.test.ts      # Unit test untuk tanggal, angka, & pengecualian ID
│     ├─ detectType.test.ts      # Unit test deteksi ISO regex, status, tipe
│     ├─ deepParse.test.ts       # Unit test deep parse JSON berlapis
│     ├─ diff.test.ts            # Unit test row compare & JSON diff
│     └─ similarity.test.ts      # Unit test kesamaan data (Level 1, 2, 3, normalization)
├─ README.md
├─ package.json
├─ tsconfig.json
└─ tailwind.config.ts
```

---

## 📝 Catatan Keputusan

1. **Definisi Kesamaan (`normalizeForCompare` & `valueKey`)**:
   - Angka: `289800.0` dan `289800` dinormalisasi sama sebagai tipe number (`num:289800`).
   - Tanggal: dibandingkan berdasarkan string ISO mentahnya (bukan format tampilan), sehingga presisi.
   - String: case-sensitive, spasi di kedua ujung diabaikan (*trimmed*).
   - Object/Array: object di-sort key-nya secara rekursif agar urutan penulisan properti tidak membedakan object; array urutan indeksnya tetap dipertahankan.
   - `null` vs `null` bernilai sama; tetapi `null` vs missing key (`undefined`) bernilai beda.
2. **Pencegahan UTC Drift pada Tanggal**:
   - String tanggal ISO tanpa offset zona waktu diurai langsung dari token regex (`YYYY`, `MM`, `DD`, `HH`, `mm`). Tanggal tidak akan bergeser mundur ke hari sebelumnya akibat perbedaan timezone mesin lokal.
3. **Pengecualian Kolom ID dari Pemisah Ribuan**:
   - Kolom yang mengandung kata kunci `no`, `entry`, `code`, `id`, `num` (misal `GRPONo: 251007784`) tidak diformat ribuan untuk menjaga integritas nomor referensi dokumen.
4. **Optimasi Performa pada Dataset Besar**:
   - Untuk baris > 1.000, komparasi $O(n^2)$ pada Level 3 dioptimalkan dengan pengelompokan hash gabungan kolom non-abaikan untuk menemukan baris 100% identik tanpa membebani thread browser.
5. **Aksesibilitas Buta Warna (Color Blindness)**:
   - Pengelompokan baris tidak hanya mengandalkan warna latar/strip, melainkan selalu menyertakan kode huruf eksplisit (`A`, `B`, `C`...) dan label teks status (`Sama persis` / `Mirip N%`).
