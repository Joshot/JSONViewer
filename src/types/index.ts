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
