import { deepParseString } from './deepParse';
import { JsonDiffResult, RowDiffField } from '@/types';

/**
 * Memeriksa kesetaraan mendalam (deep equality) antara dua nilai
 */
export function isDeepEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (a === null || b === null || a === undefined || b === undefined) return a === b;
  if (typeof a !== typeof b) return false;

  if (typeof a === 'object') {
    if (Array.isArray(a) !== Array.isArray(b)) return false;

    if (Array.isArray(a) && Array.isArray(b)) {
      if (a.length !== b.length) return false;
      for (let i = 0; i < a.length; i++) {
        if (!isDeepEqual(a[i], b[i])) return false;
      }
      return true;
    }

    const keysA = Object.keys(a as Record<string, unknown>);
    const keysB = Object.keys(b as Record<string, unknown>);
    if (keysA.length !== keysB.length) return false;

    for (const key of keysA) {
      if (!Object.prototype.hasOwnProperty.call(b, key)) return false;
      if (!isDeepEqual((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key])) {
        return false;
      }
    }
    return true;
  }

  return false;
}

/**
 * Membandingkan beberapa baris yang dipilih dalam satu tabel.
 * Menghasilkan perbandingan field per field beserta deteksi sub-field jika field berupa object/parsed-JSON.
 */
export function compareSelectedRows(
  rows: Record<string, unknown>[],
  autoParseJson: boolean = true
): {
  fields: RowDiffField[];
  diffCount: number;
  sameCount: number;
} {
  if (rows.length === 0) {
    return { fields: [], diffCount: 0, sameCount: 0 };
  }

  // Kumpulkan seluruh key yang ada di baris-baris terpilih
  const allKeysSet = new Set<string>();
  for (const row of rows) {
    Object.keys(row).forEach((k) => allKeysSet.add(k));
  }
  const allKeys = Array.from(allKeysSet);

  const fields: RowDiffField[] = [];
  let diffCount = 0;
  let sameCount = 0;

  for (const key of allKeys) {
    const rawValues = rows.map((r) => r[key]);
    const parsedValues = rawValues.map((v) => {
      if (autoParseJson && typeof v === 'string') {
        const res = deepParseString(v);
        return res.isParsed ? res.value : v;
      }
      return v;
    });

    // Periksa apakah semua nilai pada key ini sama di seluruh baris
    let isDifferent = false;
    const firstVal = parsedValues[0];
    for (let i = 1; i < parsedValues.length; i++) {
      if (!isDeepEqual(firstVal, parsedValues[i])) {
        isDifferent = true;
        break;
      }
    }

    // Jika nilainya berupa object di setidaknya salah satu baris, uraikan sub-field nya
    const hasObject = parsedValues.some((v) => v !== null && typeof v === 'object');
    if (hasObject) {
      // Dapatkan semua sub-keys
      const subKeySet = new Set<string>();
      parsedValues.forEach((v) => {
        if (v && typeof v === 'object' && !Array.isArray(v)) {
          Object.keys(v as Record<string, unknown>).forEach((sk) => subKeySet.add(sk));
        }
      });

      if (subKeySet.size > 0) {
        for (const subKey of Array.from(subKeySet)) {
          const subRawValues = parsedValues.map((v) => {
            if (v && typeof v === 'object' && !Array.isArray(v)) {
              return (v as Record<string, unknown>)[subKey];
            }
            return undefined;
          });

          let subDiff = false;
          const subFirst = subRawValues[0];
          for (let i = 1; i < subRawValues.length; i++) {
            if (!isDeepEqual(subFirst, subRawValues[i])) {
              subDiff = true;
              break;
            }
          }

          fields.push({
            path: `${key}.${subKey}`,
            isDifferent: subDiff,
            values: subRawValues,
            rawValues: subRawValues,
          });

          if (subDiff) diffCount++;
          else sameCount++;
        }
        continue;
      }
    }

    fields.push({
      path: key,
      isDifferent,
      values: parsedValues,
      rawValues,
    });

    if (isDifferent) diffCount++;
    else sameCount++;
  }

  return { fields, diffCount, sameCount };
}

/**
 * Menemukan kolom-kolom yang memiliki nilai berbeda di seluruh baris sebuah tabel
 * Digunakan untuk fitur "Highlight kolom yang berbeda".
 */
export function getDivergentColumns(rows: Record<string, unknown>[], columns: string[]): Set<string> {
  const divergent = new Set<string>();
  if (rows.length <= 1) return divergent;

  for (const col of columns) {
    const firstVal = rows[0]?.[col];
    for (let i = 1; i < rows.length; i++) {
      if (!isDeepEqual(firstVal, rows[i]?.[col])) {
        divergent.add(col);
        break;
      }
    }
  }

  return divergent;
}

/**
 * Melakukan perbandingan mendalam (diff) antara JSON A dan JSON B.
 * Mendukung pencocokan baris array of objects berdasarkan key unik (misal "GRPONo"),
 * atau berdasarkan indeks array.
 */
export function diffTwoJsons(
  jsonA: unknown,
  jsonB: unknown,
  matchKey?: string
): {
  diffs: JsonDiffResult[];
  summary: { added: number; removed: number; changed: number; same: number };
} {
  const diffs: JsonDiffResult[] = [];
  const summary = { added: 0, removed: 0, changed: 0, same: 0 };

  function addResult(item: JsonDiffResult) {
    diffs.push(item);
    summary[item.status]++;
  }

  function compareRecursive(a: unknown, b: unknown, currentPath: string) {
    // Kasus 1: Tipe data atau nilai null/undefined
    if (a === undefined && b !== undefined) {
      addResult({ path: currentPath, status: 'added', newValue: b });
      return;
    }
    if (a !== undefined && b === undefined) {
      addResult({ path: currentPath, status: 'removed', oldValue: a });
      return;
    }
    if (a === b) {
      addResult({ path: currentPath, status: 'same', oldValue: a, newValue: b });
      return;
    }
    if (typeof a !== typeof b || a === null || b === null) {
      addResult({ path: currentPath, status: 'changed', oldValue: a, newValue: b });
      return;
    }

    // Kasus 2: Array
    if (Array.isArray(a) && Array.isArray(b)) {
      // Jika matchKey ditentukan dan elemen adalah object yang memiliki key tersebut
      if (matchKey) {
        const mapA = new Map<unknown, unknown>();
        const mapB = new Map<unknown, unknown>();

        a.forEach((item, index) => {
          const keyVal = item && typeof item === 'object' ? (item as Record<string, unknown>)[matchKey] : undefined;
          if (keyVal !== undefined) mapA.set(keyVal, item);
          else mapA.set(`_idx_${index}`, item);
        });

        b.forEach((item, index) => {
          const keyVal = item && typeof item === 'object' ? (item as Record<string, unknown>)[matchKey] : undefined;
          if (keyVal !== undefined) mapB.set(keyVal, item);
          else mapB.set(`_idx_${index}`, item);
        });

        const allKeys = Array.from(new Set([...Array.from(mapA.keys()), ...Array.from(mapB.keys())]));
        for (const k of allKeys) {
          const valA = mapA.get(k);
          const valB = mapB.get(k);
          const subPath = `${currentPath}[${matchKey}=${k}]`;
          compareRecursive(valA, valB, subPath);
        }
        return;
      }

      // Default: bandingkan berdasarkan index
      const maxLen = Math.max(a.length, b.length);
      for (let i = 0; i < maxLen; i++) {
        const subPath = `${currentPath}[${i}]`;
        compareRecursive(a[i], b[i], subPath);
      }
      return;
    }

    // Kasus 3: Object
    if (typeof a === 'object' && typeof b === 'object') {
      const objA = a as Record<string, unknown>;
      const objB = b as Record<string, unknown>;
      const allKeys = Array.from(new Set([...Object.keys(objA), ...Object.keys(objB)]));

      for (const k of allKeys) {
        const subPath = currentPath ? `${currentPath}.${k}` : k;
        compareRecursive(objA[k], objB[k], subPath);
      }
      return;
    }

    // Kasus 4: Primitif beda nilai
    addResult({ path: currentPath, status: 'changed', oldValue: a, newValue: b });
  }

  compareRecursive(jsonA, jsonB, '');
  return { diffs, summary };
}
