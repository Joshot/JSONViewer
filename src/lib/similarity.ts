import { deepParseString } from './deepParse';
import {
  ColumnSimilarityLevel1,
  ColumnSimilarityLevel2,
  RepeatedValueGroup,
  RowSimilarityGroup,
  RowSimilarityInfo,
  SimilarityAnalysisResult,
  SimilarityOptions,
} from '@/types';

// Palet 8 warna lembut untuk chip nilai berulang (Level 2)
export const REPEATED_VALUE_PALETTE = [
  'bg-sky-100/80 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300 border border-sky-300/70 dark:border-sky-800',
  'bg-amber-100/80 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-300/70 dark:border-amber-800',
  'bg-purple-100/80 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300 border border-purple-300/70 dark:border-purple-800',
  'bg-teal-100/80 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300 border border-teal-300/70 dark:border-teal-800',
  'bg-rose-100/80 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 border border-rose-300/70 dark:border-rose-800',
  'bg-indigo-100/80 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300 border border-indigo-300/70 dark:border-indigo-800',
  'bg-cyan-100/80 text-cyan-800 dark:bg-cyan-950/60 dark:text-cyan-300 border border-cyan-300/70 dark:border-cyan-800',
  'bg-lime-100/80 text-lime-800 dark:bg-lime-950/60 dark:text-lime-300 border border-lime-300/70 dark:border-lime-800',
];

// Palet warna untuk strip & badge Kelompok Baris (Level 3)
export const GROUP_COLOR_PALETTE = [
  { hex: '#10b981', badgeClass: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-300' }, // Hijau
  { hex: '#6366f1', badgeClass: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300 border-indigo-300' },     // Indigo
  { hex: '#f59e0b', badgeClass: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border-amber-300' },       // Amber
  { hex: '#ec4899', badgeClass: 'bg-pink-100 text-pink-800 dark:bg-pink-950 dark:text-pink-300 border-pink-300' },           // Pink
  { hex: '#8b5cf6', badgeClass: 'bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-300 border-violet-300' },   // Violet
  { hex: '#06b6d4', badgeClass: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-950 dark:text-cyan-300 border-cyan-300' },           // Cyan
  { hex: '#14b8a6', badgeClass: 'bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300 border-teal-300' },           // Teal
  { hex: '#f43f5e', badgeClass: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border-rose-300' },           // Rose
];

/**
 * Normalisasi nilai untuk keperluan perbandingan kesamaan data.
 * Aturan:
 * - Angka: 289800.0 dan 289800 dinormalisasi sama (angka numerik).
 * - Tanggal: dibandingkan sebagai string ISO mentah (bukan teks format).
 * - String: case-sensitive, spasi di kedua ujung diabaikan (trimmed).
 * - Object / Array / JSON-string: deep-parse jika string memuat JSON, sort key object agar urutan key tidak membedakan.
 * - null vs null = sama.
 * - key tidak ada (undefined) vs null = BEDA.
 */
export function normalizeForCompare(value: unknown): unknown {
  if (value === undefined) return '__MISSING_KEY__';
  if (value === null) return null;

  // Tangani angka
  if (typeof value === 'number') {
    return Number(value);
  }

  // Tangani string
  if (typeof value === 'string') {
    const trimmed = value.trim();

    // Coba deep-parse jika berupa JSON-string (object/array)
    const parseRes = deepParseString(trimmed);
    if (parseRes.isParsed && typeof parseRes.value === 'object' && parseRes.value !== null) {
      return normalizeObjectOrArray(parseRes.value);
    }

    return trimmed;
  }

  // Tangani boolean
  if (typeof value === 'boolean') {
    return value;
  }

  // Tangani object atau array langsung
  if (typeof value === 'object') {
    return normalizeObjectOrArray(value);
  }

  return value;
}

/**
 * Normalisasi object dan array secara rekursif.
 * Object: key diurutkan secara alfabetis agar urutan penulisan tidak mempengaruhi kesamaan.
 * Array: urutan elemen dipertahankan.
 */
function normalizeObjectOrArray(obj: object): unknown {
  if (Array.isArray(obj)) {
    return obj.map(normalizeForCompare);
  }

  const sortedObj: Record<string, unknown> = {};
  const keys = Object.keys(obj as Record<string, unknown>).sort();
  for (const k of keys) {
    sortedObj[k] = normalizeForCompare((obj as Record<string, unknown>)[k]);
  }
  return sortedObj;
}

/**
 * Menghasilkan kunci string yang stabil (valueKey) untuk keperluan hashing / Map lookup.
 * Nilai yang secara semantik "sama" menurut normalizeForCompare akan menghasilkan string yang persis sama.
 */
export function valueKey(value: unknown): string {
  if (value === undefined) return '__UNDEFINED_KEY__';
  if (value === null) return '__NULL_VAL__';

  if (typeof value === 'number') {
    return `num:${Number(value)}`;
  }

  if (typeof value === 'boolean') {
    return `bool:${value}`;
  }

  if (typeof value === 'string') {
    const trimmed = value.trim();
    // Cek apakah string berisi JSON bertingkat
    const parsed = deepParseString(trimmed);
    if (parsed.isParsed && typeof parsed.value === 'object' && parsed.value !== null) {
      return `json:${stableStringify(normalizeObjectOrArray(parsed.value))}`;
    }
    return `str:${trimmed}`;
  }

  if (typeof value === 'object') {
    return `obj:${stableStringify(normalizeObjectOrArray(value))}`;
  }

  return `raw:${String(value)}`;
}

/**
 * Serialisasi JSON yang stabil dengan key terurut
 */
function stableStringify(obj: unknown): string {
  if (obj === null || typeof obj !== 'object') {
    return JSON.stringify(obj);
  }
  if (Array.isArray(obj)) {
    return `[${obj.map(stableStringify).join(',')}]`;
  }
  const keys = Object.keys(obj as Record<string, unknown>).sort();
  const entries = keys.map(
    (k) => `${JSON.stringify(k)}:${stableStringify((obj as Record<string, unknown>)[k])}`
  );
  return `{${entries.join(',')}}`;
}

/**
 * Level 1: Analisis kolom untuk menemukan parameter yang sama di SELURUH baris.
 * Memeriksa apakah key ada di setiap baris dan semua nilainya memiliki valueKey identik.
 */
export function analyzeColumns(
  rows: Record<string, unknown>[],
  columns: string[],
  options: SimilarityOptions
): {
  level1Columns: ColumnSimilarityLevel1[];
  level1IdenticalColumns: Set<string>;
  level1NullColumns: Set<string>;
} {
  const level1Columns: ColumnSimilarityLevel1[] = [];
  const level1IdenticalColumns = new Set<string>();
  const level1NullColumns = new Set<string>();

  if (rows.length === 0) {
    return { level1Columns, level1IdenticalColumns, level1NullColumns };
  }

  // Jika opsi applyIgnoredToLevel1And2 aktif, abaikan kolom tersebut dari Level 1
  const ignoredSet = options.applyIgnoredToLevel1And2
    ? new Set(options.ignoredColumns)
    : new Set<string>();

  for (const col of columns) {
    if (ignoredSet.has(col)) continue;

    // Periksa apakah key ada di setiap baris
    let hasKeyInAll = true;
    for (const r of rows) {
      if (!Object.prototype.hasOwnProperty.call(r, col) || r[col] === undefined) {
        hasKeyInAll = false;
        break;
      }
    }

    if (!hasKeyInAll) continue;

    // Ambil kunci nilai baris pertama
    const firstVal = rows[0][col];
    const firstKey = valueKey(firstVal);
    let isIdentical = true;

    for (let i = 1; i < rows.length; i++) {
      if (valueKey(rows[i][col]) !== firstKey) {
        isIdentical = false;
        break;
      }
    }

    if (isIdentical) {
      const isNull = firstVal === null;
      level1Columns.push({
        column: col,
        isIdentical: true,
        hasKeyInAllRows: true,
        sampleValue: firstVal,
        isNull,
        valueKey: firstKey,
      });

      level1IdenticalColumns.add(col);
      if (isNull) level1NullColumns.add(col);
    }
  }

  return { level1Columns, level1IdenticalColumns, level1NullColumns };
}

/**
 * Level 2: Menemukan nilai berulang pada kolom yang sama di SEBAGIAN baris
 * (muncul >= 2 baris dan < total baris).
 */
export function findRepeatedValues(
  rows: Record<string, unknown>[],
  columns: string[],
  level1IdenticalColumns: Set<string>,
  options: SimilarityOptions
): Map<string, ColumnSimilarityLevel2> {
  const result = new Map<string, ColumnSimilarityLevel2>();

  if (rows.length < 2) return result;

  const ignoredSet = options.applyIgnoredToLevel1And2
    ? new Set(options.ignoredColumns)
    : new Set<string>();

  for (const col of columns) {
    if (ignoredSet.has(col)) continue;
    // Jika kolom sudah sama di SEMUA baris (Level 1), lewati dari Level 2
    if (level1IdenticalColumns.has(col)) continue;

    // Kelompokkan baris berdasarkan valueKey
    const valueMap = new Map<string, { value: unknown; rowIndices: number[] }>();

    rows.forEach((row, rowIndex) => {
      if (!Object.prototype.hasOwnProperty.call(row, col) || row[col] === undefined) {
        return;
      }
      const val = row[col];
      const key = valueKey(val);
      if (!valueMap.has(key)) {
        valueMap.set(key, { value: val, rowIndices: [] });
      }
      valueMap.get(key)!.rowIndices.push(rowIndex);
    });

    // Ambil nilai yang muncul di >= 2 baris
    const repeatedGroups: RepeatedValueGroup[] = [];
    const cellColors = new Map<number, string>();
    const cellTooltips = new Map<number, string>();

    let colorIndex = 0;
    for (const [vKey, data] of Array.from(valueMap.entries())) {
      if (data.rowIndices.length >= 2 && data.rowIndices.length < rows.length) {
        const colorClass = REPEATED_VALUE_PALETTE[colorIndex % REPEATED_VALUE_PALETTE.length];
        colorIndex++;

        repeatedGroups.push({
          valueKey: vKey,
          value: data.value,
          rowIndices: data.rowIndices,
          colorClass,
        });

        // Buat tooltip ramah untuk tiap baris dalam grup ini
        const rowLabels = data.rowIndices.map((i) => `#${i + 1}`).join(', ');
        data.rowIndices.forEach((rIdx) => {
          cellColors.set(rIdx, colorClass);
          cellTooltips.set(rIdx, `Nilai ini sama dengan baris ${rowLabels}`);
        });
      }
    }

    if (repeatedGroups.length > 0) {
      result.set(col, {
        column: col,
        repeatedGroups,
        cellColors,
        cellTooltips,
      });
    }
  }

  return result;
}

/**
 * Deteksi otomatis kolom yang nilainya selalu unik di seluruh baris
 * (misal GRPONo, DocEntryGRPO).
 */
export function detectUniqueColumns(
  rows: Record<string, unknown>[],
  columns: string[]
): string[] {
  if (rows.length < 3) return [];

  const uniqueCols: string[] = [];
  for (const col of columns) {
    const set = new Set<string>();
    let hasAll = true;

    for (const r of rows) {
      if (r[col] === undefined) {
        hasAll = false;
        break;
      }
      set.add(valueKey(r[col]));
    }

    // Jika jumlah nilai unik sama persis dengan jumlah baris
    if (hasAll && set.size === rows.length) {
      uniqueCols.push(col);
    }
  }

  return uniqueCols;
}

/**
 * Menghitung tingkat kemiripan antara dua baris berdasarkan field-field yang dihitung
 * (union key kedua baris di luar kolom yang diabaikan).
 */
export function rowSimilarity(
  rowA: Record<string, unknown>,
  rowB: Record<string, unknown>,
  evaluatedColumns: string[]
): {
  similarity: number;
  matchingCount: number;
  totalCount: number;
  differentFields: string[];
} {
  if (evaluatedColumns.length === 0) {
    return { similarity: 1, matchingCount: 0, totalCount: 0, differentFields: [] };
  }

  let matchingCount = 0;
  const differentFields: string[] = [];

  for (const col of evaluatedColumns) {
    const valA = rowA[col];
    const valB = rowB[col];

    if (valueKey(valA) === valueKey(valB)) {
      matchingCount++;
    } else {
      differentFields.push(col);
    }
  }

  const similarity = matchingCount / evaluatedColumns.length;
  return {
    similarity,
    matchingCount,
    totalCount: evaluatedColumns.length,
    differentFields,
  };
}

/**
 * Struktur data Disjoint-Set Union (Union-Find) untuk mengelompokkan baris mirip
 */
class UnionFind {
  parent: number[];

  constructor(size: number) {
    this.parent = Array.from({ length: size }, (_, i) => i);
  }

  find(i: number): number {
    if (this.parent[i] === i) return i;
    this.parent[i] = this.find(this.parent[i]);
    return this.parent[i];
  }

  union(i: number, j: number) {
    const rootI = this.find(i);
    const rootJ = this.find(j);
    if (rootI !== rootJ) {
      this.parent[rootI] = rootJ;
    }
  }
}

/**
 * Level 3: Mengelompokkan baris kembar / hampir kembar (mirip >= ambang)
 */
export function groupSimilarRows(
  rows: Record<string, unknown>[],
  columns: string[],
  options: SimilarityOptions,
  maxExactRowsLimit: number = 1000
): {
  groups: RowSimilarityGroup[];
  rowSimilarityMap: Map<number, RowSimilarityInfo>;
} {
  const groups: RowSimilarityGroup[] = [];
  const rowSimilarityMap = new Map<number, RowSimilarityInfo>();

  if (rows.length < 2) {
    return { groups, rowSimilarityMap };
  }

  // Kolom yang dievaluasi = kolom tabel dikurangi kolom yang diabaikan
  const ignoredSet = new Set(options.ignoredColumns);
  const evaluatedColumns = columns.filter((c) => !ignoredSet.has(c));

  if (evaluatedColumns.length === 0) {
    return { groups, rowSimilarityMap };
  }

  const n = rows.length;
  const uf = new UnionFind(n);

  // Jika data sangat besar (> 1000 baris), batasi perbandingan n^2 ke exact match hash
  const isLargeDataset = n > maxExactRowsLimit;

  if (isLargeDataset) {
    // Kelompokkan exact match via hash gabungan kolom
    const hashGroups = new Map<string, number[]>();
    rows.forEach((row, idx) => {
      const combinedHash = evaluatedColumns.map((col) => valueKey(row[col])).join('|');
      if (!hashGroups.has(combinedHash)) hashGroups.set(combinedHash, []);
      hashGroups.get(combinedHash)!.push(idx);
    });

    for (const members of Array.from(hashGroups.values())) {
      if (members.length >= 2) {
        for (let i = 1; i < members.length; i++) {
          uf.union(members[0], members[i]);
        }
      }
    }
  } else {
    // Pembandingan n^2 untuk dataset normal
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const sim = rowSimilarity(rows[i], rows[j], evaluatedColumns);
        if (sim.similarity >= options.threshold) {
          uf.union(i, j);
        }
      }
    }
  }

  // Kumpulkan anggota per root Union-Find
  const componentMap = new Map<number, number[]>();
  for (let i = 0; i < n; i++) {
    const root = uf.find(i);
    if (!componentMap.has(root)) componentMap.set(root, []);
    componentMap.get(root)!.push(i);
  }

  // Filter hanya kelompok yang memiliki minimal 2 anggota
  const validComponents = Array.from(componentMap.values()).filter(
    (members) => members.length >= 2
  );

  // Urutkan kelompok berdasarkan jumlah anggota terbanyak
  validComponents.sort((a, b) => b.length - a.length);

  validComponents.forEach((members, groupIdx) => {
    // Generate kode kelompok: 'A', 'B', 'C', ..., 'Z', 'AA', dsb.
    const groupId = String.fromCharCode(65 + (groupIdx % 26)) + (groupIdx >= 26 ? Math.floor(groupIdx / 26) : '');
    const colorInfo = GROUP_COLOR_PALETTE[groupIdx % GROUP_COLOR_PALETTE.length];

    // Hitung perbedaan dan kemiripan rata-rata di antara anggota kelompok
    const diffFieldSet = new Set<string>();
    let totalSim = 0;
    let pairCount = 0;
    let isExact = true;

    for (let i = 0; i < members.length; i++) {
      for (let j = i + 1; j < members.length; j++) {
        const sim = rowSimilarity(rows[members[i]], rows[members[j]], evaluatedColumns);
        totalSim += sim.similarity;
        pairCount++;
        if (sim.differentFields.length > 0) {
          isExact = false;
          sim.differentFields.forEach((f) => diffFieldSet.add(f));
        }
      }
    }

    const avgSim = pairCount > 0 ? totalSim / pairCount : 1;
    const simPercent = Math.round(avgSim * 100);
    const differentFields = Array.from(diffFieldSet);

    const groupObj: RowSimilarityGroup = {
      groupId,
      colorHex: colorInfo.hex,
      colorBadgeClass: colorInfo.badgeClass,
      rowIndices: members,
      isExact,
      similarityPercent: simPercent,
      matchingFieldCount: evaluatedColumns.length - differentFields.length,
      totalFieldCount: evaluatedColumns.length,
      differentFields,
    };

    groups.push(groupObj);

    // Daftarkan info per baris untuk mempermudah render tabel
    members.forEach((m) => {
      const partners = members.filter((idx) => idx !== m);
      rowSimilarityMap.set(m, {
        rowIndex: m,
        group: groupObj,
        partnerRowIndices: partners,
        differentFields,
        isExact,
        similarityPercent: simPercent,
      });
    });
  });

  return { groups, rowSimilarityMap };
}

/**
 * Menghasilkan urutan indeks baris jika opsi "Urutkan per kelompok" aktif.
 * Baris sekelompok ditaruh berdampingan, kelompok terbanyak di atas, diikuti baris tanpa kelompok.
 */
export function getOrderedRowIndices(
  rows: Record<string, unknown>[],
  groups: RowSimilarityGroup[],
  sortByGroup: boolean
): number[] {
  const total = rows.length;
  const originalIndices = Array.from({ length: total }, (_, i) => i);
  if (!sortByGroup || groups.length === 0) {
    return originalIndices;
  }

  const placed = new Set<number>();
  const ordered: number[] = [];

  // Masukkan baris dari tiap kelompok
  for (const group of groups) {
    for (const idx of group.rowIndices) {
      if (!placed.has(idx)) {
        placed.add(idx);
        ordered.push(idx);
      }
    }
  }

  // Masukkan sisa baris yang tidak memiliki kelompok
  for (let i = 0; i < total; i++) {
    if (!placed.has(i)) {
      ordered.push(i);
    }
  }

  return ordered;
}

/**
 * Pipeline utama analisis kesamaan data yang menggabungkan Level 1, Level 2, dan Level 3
 */
export function analyzeSimilarity(
  rows: Record<string, unknown>[],
  columns: string[],
  options: SimilarityOptions
): SimilarityAnalysisResult {
  // Jika Mode Kesamaan tidak aktif
  if (!options.enabled || rows.length === 0) {
    return {
      level1Columns: [],
      level1IdenticalColumns: new Set(),
      level1NullColumns: new Set(),
      level2Columns: new Map(),
      level3Groups: [],
      rowSimilarityMap: new Map(),
      autoUniqueColumns: [],
      orderedRowIndices: Array.from({ length: rows.length }, (_, i) => i),
    };
  }

  // 1. Deteksi kolom ID unik otomatis
  const autoUniqueColumns = detectUniqueColumns(rows, columns);

  // 2. Level 1: Param sama di semua baris
  const { level1Columns, level1IdenticalColumns, level1NullColumns } = analyzeColumns(
    rows,
    columns,
    options
  );

  // 3. Level 2: Param sama di sebagian baris (nilai berulang)
  const level2Columns = findRepeatedValues(
    rows,
    columns,
    level1IdenticalColumns,
    options
  );

  // 4. Level 3: Baris kembar / hampir kembar
  const { groups: level3Groups, rowSimilarityMap } = groupSimilarRows(
    rows,
    columns,
    options
  );

  // 5. Urutan baris per kelompok jika diaktifkan
  const orderedRowIndices = getOrderedRowIndices(
    rows,
    level3Groups,
    options.sortByGroup
  );

  return {
    level1Columns,
    level1IdenticalColumns,
    level1NullColumns,
    level2Columns,
    level3Groups,
    rowSimilarityMap,
    autoUniqueColumns,
    orderedRowIndices,
  };
}
