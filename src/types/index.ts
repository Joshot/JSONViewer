export type DateLocale = 'id-ID' | 'en-US';
export type NumberLocale = 'id-ID' | 'en-US';
export type Density = 'comfortable' | 'compact';
export type ColorAccent = 'indigo' | 'emerald' | 'amber' | 'rose' | 'sky' | 'violet';

export interface AppSettings {
  dateLocale: DateLocale;
  numberLocale: NumberLocale;
  exemptIdColumns: boolean;
  autoParseJsonStrings: boolean;
  density: Density;
  idKeywords: string[];
}

export interface DetectedTable {
  id: string;
  title: string;
  path: string;
  rows: Record<string, unknown>[];
  columns: string[];
  colorAccent: ColorAccent;
  isPrimitiveArray?: boolean;
  isKeyValue?: boolean;
}

export interface ParseResult {
  data: unknown;
  tables: DetectedTable[];
  infoCards: Record<string, unknown>;
  totalRows: number;
  sizeBytes: number;
  error?: string;
  errorLocation?: { line: number; column: number };
}

export type ValueType =
  | 'date'
  | 'number'
  | 'numeric-string'
  | 'null'
  | 'undefined'
  | 'boolean'
  | 'status'
  | 'string'
  | 'object'
  | 'array'
  | 'parsed-json';

export type StatusCategory = 'success' | 'danger' | 'warning' | 'neutral';

export interface DeepParseResult {
  value: unknown;
  isParsed: boolean;
  rawString?: string;
  depth: number;
}

export interface RowDiffField {
  path: string;
  isDifferent: boolean;
  values: unknown[];
  rawValues: unknown[];
}

export interface JsonDiffResult {
  path: string;
  status: 'added' | 'removed' | 'changed' | 'same';
  oldValue?: unknown;
  newValue?: unknown;
}

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

/* =========================================================================
   Tipe Data untuk Fitur Kesamaan Data (Similarity Marking)
   ========================================================================= */

export interface ColumnSimilarityLevel1 {
  column: string;
  isIdentical: boolean;
  hasKeyInAllRows: boolean;
  sampleValue: unknown;
  isNull: boolean;
  valueKey: string;
}

export interface RepeatedValueGroup {
  valueKey: string;
  value: unknown;
  rowIndices: number[]; // indeks baris (0-based)
  colorClass: string;   // kelas warna chip Tailwind
}

export interface ColumnSimilarityLevel2 {
  column: string;
  repeatedGroups: RepeatedValueGroup[];
  cellColors: Map<number, string>;    // rowIndex -> kelas warna chip
  cellTooltips: Map<number, string>;  // rowIndex -> tooltip teks
}

export interface RowSimilarityGroup {
  groupId: string;             // 'A', 'B', 'C', dsb.
  colorHex: string;            // warna strip
  colorBadgeClass: string;     // kelas badge warna
  rowIndices: number[];        // baris yang tergabung dalam kelompok
  isExact: boolean;            // true jika 100% sama
  similarityPercent: number;   // persentase kemiripan
  matchingFieldCount: number;  // jumlah field yang sama
  totalFieldCount: number;     // total field yang dihitung
  differentFields: string[];   // daftar field yang berbeda
}

export interface RowSimilarityInfo {
  rowIndex: number;
  group?: RowSimilarityGroup;
  partnerRowIndices: number[];
  differentFields: string[];
  isExact: boolean;
  similarityPercent: number;
}

export interface SimilarityOptions {
  enabled: boolean;
  threshold: number;             // ambang batas kemiripan (0.50 s.d 1.00, default 0.90)
  ignoredColumns: string[];      // daftar kolom yang diabaikan di Level 3
  applyIgnoredToLevel1And2: boolean; // default false
  sortByGroup: boolean;          // default false
  showRepeatedChips?: boolean;   // default false (FASE 4: kurangi kebisingan warna)
}

export interface SimilarityAnalysisResult {
  level1Columns: ColumnSimilarityLevel1[];
  level1IdenticalColumns: Set<string>;
  level1NullColumns: Set<string>;
  level2Columns: Map<string, ColumnSimilarityLevel2>;
  level3Groups: RowSimilarityGroup[];
  rowSimilarityMap: Map<number, RowSimilarityInfo>;
  autoUniqueColumns: string[];   // kolom yang selalu unik terdeteksi otomatis
  orderedRowIndices: number[];   // urutan baris hasil sort kelompok jika aktif
}
