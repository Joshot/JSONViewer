# JSONVIEWER — Modern JSON to Table Converter

Web app modern, minimalis, dan sangat cepat untuk mengubah data JSON menjadi tabel yang rapi, berwarna, dan mudah dibaca secara **100% Client-Side** (tidak ada data yang dikirim ke server/backend).

---

## 🚀 Cara Install & Menjalankan

### Prasyarat
- Node.js (v18.17 atau lebih baru)
- npm

### 1. Masuk ke direktori project
```bash
cd Documents/GitHub/JSONVIEWER
```

### 2. Install dependensi
```bash
npm install
```

### 3. Jalankan server development
```bash
npm run dev
```
Buka browser dan akses [http://localhost:3000](http://localhost:3000).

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

1. **Deteksi Tabel Otomatis (`detectTables.ts`)**:
   - Menelusuri seluruh struktur JSON secara rekursif. Setiap *array of objects* otomatis dijadikan section tabel terpisah.
   - Judul section = path data (misal: `ReturnMessage`, `data.items`).
   - Warna aksen header berotasi halus antar tabel (`indigo`, `emerald`, `amber`, `rose`, `sky`, `violet`).
   - Root berupa array langsung menjadi tabel, root object tunggal menjadi tabel Key-Value 2 kolom, dan array nilai primitif menjadi tabel 1 kolom dengan indeks.
   - Nilai primitif di level root (seperti `ReturnStatus: "Success"`) tampil sebagai kartu Info ringkas di atas tabel.

2. **Smart Formatting Tanggal & Angka (`formatters.ts`, `detectType.ts`, `CellRenderer.tsx`)**:
   - **Tanggal ISO**: Dideteksi menggunakan regex ISO 8601 ketat tanpa pergeseran hari (mencegah bug UTC drift). Nilai tengah malam diformat `19 Aug 2025` (EN) atau `19 Agu 2025` (ID); jika ada jam spesifik diformat `19 Aug 2025, 14:30`. Dilengkapi tooltip string asli.
   - **Angka**: Format pemisah ribuan otomatis (`id-ID` menggunakan titik `289.800`, `en-US` menggunakan koma `289,800`). Angka desimal dipertahankan hingga 4 digit. Rata kanan dan font tabular monospace.
   - **Pengecualian Kolom ID**: Kolom yang mengandung kata kunci seperti `No`, `Entry`, `Code`, `ID`, `Num` (misal: `GRPONo`, `DocEntryGRPO`, `ItemCode`) **tidak diberi pemisah ribuan** sehingga nomor dokumen tidak terpecah. Kata kunci ini dapat dikustomisasi dan di-toggle di Pengaturan.
   - **Status Badge**: Kolom bernama status (`status`, `QCStatus`, dll.) otomatis diberi badge berwarna: Hijau (`OK`, `Success`, `Approved`, `Done`, `Active`, `Closed`), Merah (`Not OK`, `Failed`, `Error`, `Rejected`), Kuning (`Pending`, `Open`, `Waiting`), dan Netral.
   - **String Angka**: String murni digit seperti `"251000814"` tetap ditampilkan rata kiri dengan font monospace.
   - **Null & Missing Key**: `null` asli diberi badge abu-abu kecil, sedangkan key yang tidak ada di baris tersebut menampilkan tanda `—`.

3. **Auto Deep-Parse JSON di dalam String (`deepParse.ts`)**:
   - Otomatis mengurai string hasil `JSON.stringify` (termasuk yang berlapis ganda/tiga) hingga maksimal 5 level.
   - Sel yang berhasil di-parse diberi badge kecil `parsed`.
   - Mengembang menjadi nested table interaktif atau key-value list yang collapsible di dalam sel.

4. **Interaktivitas Tabel Penuh (`DataTable.tsx`, `ColumnToolbar.tsx`)**:
   - Header sticky saat scroll dan kolom pertama (# nomor & checkbox) sticky di sisi kiri.
   - Sorting tri-state (asc → desc → reset) pada setiap kolom.
   - Pencarian global di seluruh baris + filter per kolom individual.
   - Pemilih show/hide kolom dengan tombol "Semua" dan "Kosongkan".
   - Toggle **"Highlight Kolom Beda"**: kolom yang nilainya bervariasi antar baris diberi aksen warna, sementara kolom yang nilainya identik di semua baris diredupkan.
   - Density toggle: *Comfortable* (`px-3 py-2`) vs *Compact* (`px-2.5 py-1`).
   - Pagination cerdas: 50, 100, 250, atau Semua baris per halaman.

5. **Perbandingan Antar Baris (`RowCompare.tsx`, `diff.ts`)**:
   - Centang 2 atau lebih baris untuk memunculkan floating action bar.
   - Modal drawer perbandingan baris vs baris: sel berbeda di-highlight kuning lembut.
   - Deep comparison pada field object atau JSON-in-string yang telah di-parse (misal: `Meta.tags`).
   - Filter cepat: "Hanya yang Berbeda" atau "Hanya yang Sama".

6. **Perbandingan Dua JSON (`JsonCompare.tsx`)**:
   - Tab "Compare JSON" berdampingan (JSON A vs JSON B).
   - Diff detail: Ditambah (hijau), Dihapus (merah), Berubah (kuning: `A → B`), dan Sama (abu-abu).
   - Opsi pencocokan baris array of objects berdasarkan key unik (misal `GRPONo`) atau indeks baris.
   - Ringkasan statistik jumlah perubahan.

7. **Multi View & Ekspor**:
   - **Tree View**: Pohon JSON hierarki collapsible dengan syntax highlighting warna dan klik untuk salin path (`ReturnMessage[0].Quantity`).
   - **Raw View**: JSON pretty-print dengan tombol Copy.
   - **Ekspor Data**: Copy as CSV, Download CSV, dan Download Excel (.xlsx) mengikuti kolom yang sedang aktif dan hasil filter saat ini.

8. **Pengaturan Tersimpan di Browser (`useLocalSettings.ts`)**:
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
JSONVIEWER/
├─ src/
│  ├─ app/
│  │  ├─ layout.tsx              # Root layout + font Inter/Mono + ThemeProvider
│  │  ├─ page.tsx                # Halaman utama & orchestrator seluruh tampilan
│  │  └─ globals.css             # Tailwind base & CSS variables dark mode
│  ├─ components/
│  │  ├─ Header.tsx              # Header brand, dark mode toggle, modal Settings
│  │  ├─ JsonInput.tsx           # Textarea JSON, upload/drag-drop, quick actions
│  │  ├─ ViewTabs.tsx            # Tab navigasi: Tables | Tree | Raw | Compare JSON
│  │  ├─ TableSection.tsx        # Section pembungkus 1 tabel dengan warna aksen
│  │  ├─ DataTable.tsx           # Tabel inti (sticky header/col, sort, filter, paginate)
│  │  ├─ CellRenderer.tsx        # Penampil nilai sel otomatis sesuai deteksi tipe
│  │  ├─ NestedCell.tsx          # Komponen expandable mini-table / key-value di dalam sel
│  │  ├─ ColumnToolbar.tsx       # Toolbar: search, show/hide kolom, density, export
│  │  ├─ RowCompare.tsx          # Modal perbandingan baris terpilih (diff highlight)
│  │  ├─ JsonCompare.tsx         # Tab komparasi 2 JSON (A vs B)
│  │  ├─ TreeView.tsx            # Pohon JSON collapsible dengan copy path
│  │  ├─ RawView.tsx             # Penampil JSON pretty-print dengan syntax highlight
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
│  │  ├─ export.ts               # Ekspor data ke CSV dan Excel (.xlsx)
│  │  └─ sample.ts               # Data contoh SAP PO/GRPO
│  ├─ hooks/
│  │  └─ useLocalSettings.ts     # Hook sinkronisasi pengaturan ke localStorage
│  ├─ types/
│  │  └─ index.ts                # Definisi tipe TypeScript aplikasi
│  └─ __tests__/
│     ├─ formatters.test.ts      # Unit test untuk tanggal, angka, & pengecualian ID
│     ├─ detectType.test.ts      # Unit test deteksi ISO regex, status, tipe
│     ├─ deepParse.test.ts       # Unit test deep parse JSON berlapis
│     └─ diff.test.ts            # Unit test row compare & JSON diff
├─ README.md
├─ package.json
├─ tsconfig.json
└─ tailwind.config.ts
```

---

## 📝 Catatan Keputusan

1. **Pencegahan UTC Drift pada Tanggal**:
   - Untuk string tanggal ISO tanpa offset zona waktu (misalnya `2025-08-19T00:00:00` atau `2025-08-19`), tanggal diurai secara langsung dari token regex (`YYYY`, `MM`, `DD`, `HH`, `mm`). Hal ini menjamin tanggal tidak akan bergeser mundur ke hari sebelumnya (misal menjadi `18 Aug`) akibat konversi zona waktu lokal oleh mesin browser.
2. **Pengecualian Kolom ID dari Pemisah Ribuan**:
   - Kolom yang namanya mengandung kata kunci `no`, `entry`, `code`, `id`, `num` (case-insensitive) dianggap sebagai identifier dokumen (misal `GRPONo: 251007784`), sehingga tidak diformat menjadi `251.007.784`. Daftar kata kunci ini dapat ditambah atau disesuaikan langsung lewat modal Pengaturan.
3. **Batas Kedalaman Deep Parse**:
   - Parsing JSON di dalam string dibatasi maksimal 5 kedalaman (*depth 5*) untuk mencegah potensi eksploitasi rekursi tanpa batas atau perlambatan ekstrim pada string besar.
4. **Pencocokan Baris pada Compare JSON**:
   - Jika kedua JSON memuat array of objects, pengguna dapat memilih kolom unik (seperti `GRPONo`) untuk mencocokkan baris data meskipun urutan indeksnya berbeda, atau membiarkannya default menggunakan indeks array.
5. **Ekspor Mengikuti Tampilan Aktif**:
   - Ekspor CSV dan Excel (.xlsx) menghormati kolom yang sedang dicentang (*visible columns*) dan hasil filter yang aktif, sehingga pengguna mendapatkan file yang persis sesuai kebutuhan analisisnya.
