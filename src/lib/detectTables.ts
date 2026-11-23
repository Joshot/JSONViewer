import { ColorAccent, DetectedTable, ParseResult } from '@/types';

const ACCENT_COLORS: ColorAccent[] = ['indigo', 'emerald', 'amber', 'rose', 'sky', 'violet'];

/**
 * Mendapatkan gabungan (union) seluruh nama kolom dari baris-baris dalam array of object,
 * dengan urutan sesuai kemunculan pertama.
 */
export function extractUnionColumns(rows: Record<string, unknown>[]): string[] {
  const columnSet = new Set<string>();
  const columns: string[] = [];

  for (const row of rows) {
    if (row && typeof row === 'object' && !Array.isArray(row)) {
      for (const key of Object.keys(row)) {
        if (!columnSet.has(key)) {
          columnSet.add(key);
          columns.push(key);
        }
      }
    }
  }

  return columns;
}

/**
 * Menentukan apakah sebuah array berisi object (minimal ada 1 elemen berupa object dan bukan null)
 */
function isArrayOfObjects(arr: unknown[]): boolean {
  if (arr.length === 0) return true;
  return arr.some((item) => item !== null && typeof item === 'object' && !Array.isArray(item));
}

/**
 * Menentukan apakah sebuah array berisi nilai primitif (semua elemennya bukan object)
 */
function isArrayOfPrimitives(arr: unknown[]): boolean {
  if (arr.length === 0) return false;
  return arr.every((item) => item === null || typeof item !== 'object');
}

/**
 * Menelusuri struktur JSON secara rekursif untuk mendeteksi semua tabel (array of object),
 * array nilai primitif, atau fallback object tunggal menjadi tabel Key-Value.
 */
export function analyzeJsonData(data: unknown): ParseResult {
  const tables: DetectedTable[] = [];
  const infoCards: Record<string, unknown> = {};
  let colorIndex = 0;

  const getNextAccent = (): ColorAccent => {
    const color = ACCENT_COLORS[colorIndex % ACCENT_COLORS.length];
    colorIndex++;
    return color;
  };

  // Kasus 1: Root adalah array
  if (Array.isArray(data)) {
    if (isArrayOfObjects(data)) {
      const rows = data as Record<string, unknown>[];
      tables.push({
        id: 'table-root',
        title: 'Root Array',
        path: 'root',
        rows,
        columns: extractUnionColumns(rows),
        colorAccent: getNextAccent(),
      });
    } else {
      // Array primitif pada root
      const rows = data.map((val) => ({ Value: val }));
      tables.push({
        id: 'table-root-primitive',
        title: 'Root List',
        path: 'root',
        rows,
        columns: ['Value'],
        colorAccent: getNextAccent(),
        isPrimitiveArray: true,
      });
    }
  } 
  // Kasus 2: Root adalah object
  else if (data && typeof data === 'object') {
    const rootObj = data as Record<string, unknown>;

    // Fungsi rekursif untuk menelusuri nested object & array
    function traverse(current: unknown, currentPath: string) {
      if (!current || typeof current !== 'object') return;

      if (Array.isArray(current)) {
        if (isArrayOfObjects(current)) {
          const rows = current as Record<string, unknown>[];
          tables.push({
            id: `table-${currentPath}`,
            title: currentPath,
            path: currentPath,
            rows,
            columns: extractUnionColumns(rows),
            colorAccent: getNextAccent(),
          });
        } else if (isArrayOfPrimitives(current) && current.length > 0) {
          const rows = current.map((val) => ({ Value: val }));
          tables.push({
            id: `table-${currentPath}`,
            title: currentPath,
            path: currentPath,
            rows,
            columns: ['Value'],
            colorAccent: getNextAccent(),
            isPrimitiveArray: true,
          });
        }
        return;
      }

      // Jika current adalah object
      for (const [key, val] of Object.entries(current as Record<string, unknown>)) {
        const nextPath = currentPath ? `${currentPath}.${key}` : key;
        if (Array.isArray(val)) {
          if (isArrayOfObjects(val)) {
            const rows = val as Record<string, unknown>[];
            tables.push({
              id: `table-${nextPath}`,
              title: nextPath,
              path: nextPath,
              rows,
              columns: extractUnionColumns(rows),
              colorAccent: getNextAccent(),
            });
          } else if (isArrayOfPrimitives(val) && val.length > 0) {
            const rows = val.map((item) => ({ Value: item }));
            tables.push({
              id: `table-${nextPath}`,
              title: nextPath,
              path: nextPath,
              rows,
              columns: ['Value'],
              colorAccent: getNextAccent(),
              isPrimitiveArray: true,
            });
          }
        } else if (val && typeof val === 'object') {
          traverse(val, nextPath);
        } else if (!currentPath) {
          // Field primitif di level root dikumpulkan untuk kartu info
          infoCards[key] = val;
        }
      }
    }

    traverse(rootObj, '');

    // Jika tidak ditemukan satupun array di dalam object, buat tabel Key-Value 2 kolom
    if (tables.length === 0) {
      const rows = Object.entries(rootObj).map(([k, v]) => ({
        Key: k,
        Value: v,
      }));

      tables.push({
        id: 'table-root-keyvalue',
        title: 'Properties',
        path: 'root',
        rows,
        columns: ['Key', 'Value'],
        colorAccent: getNextAccent(),
        isKeyValue: true,
      });
    }
  }

  // Hitung total baris di seluruh tabel
  const totalRows = tables.reduce((acc, t) => acc + t.rows.length, 0);

  // Hitung perkiraan ukuran data dalam bytes
  let sizeBytes = 0;
  try {
    sizeBytes = new Blob([JSON.stringify(data)]).size;
  } catch {
    sizeBytes = 0;
  }

  return {
    data,
    tables,
    infoCards,
    totalRows,
    sizeBytes,
  };
}
