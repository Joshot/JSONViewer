import { DeepParseResult } from '@/types';

/**
 * Logika deep parse untuk mendeteksi dan mengurai JSON yang terbungkus di dalam string.
 * Mendukung stringify berulang (double / triple stringify, misal "\"{\\\"a\\\":1}\"")
 * hingga kedalaman maksimal (default 5 level).
 * 
 * @param val Nilai yang akan diperiksa
 * @param maxDepth Batas kedalaman rekursi maksimal (mencegah loop tak terhingga)
 * @returns DeepParseResult yang memuat hasil nilai akhir, status apakah ter-parse, string asli, dan kedalaman
 */
export function deepParseString(val: unknown, maxDepth: number = 5): DeepParseResult {
  // Jika bukan tipe data string, kembalikan apa adanya
  if (typeof val !== 'string') {
    return {
      value: val,
      isParsed: false,
      depth: 0,
    };
  }

  const rawString = val;
  let currentVal: unknown = val;
  let depth = 0;

  // Lakukan iterasi parse berulang selama nilai masih bertipe string dan belum mencapai maxDepth
  while (typeof currentVal === 'string' && depth < maxDepth) {
    const trimmed = currentVal.trim();

    // Optimasi awal: JSON yang valid untuk object atau array harus diawali dan diakhiri dengan { } atau [ ]
    // Atau jika string ter-escape, mungkin diawali tanda kutip yang membungkus JSON string
    const startsWithBrace = (trimmed.startsWith('{') && trimmed.endsWith('}')) ||
                            (trimmed.startsWith('[') && trimmed.endsWith(']'));
    const isQuotedJson = trimmed.startsWith('"') && trimmed.endsWith('"') && trimmed.length > 2;

    if (!startsWithBrace && !isQuotedJson) {
      break;
    }

    try {
      const parsed: unknown = JSON.parse(trimmed);
      depth++;
      currentVal = parsed;

      // Jika hasil parse bukan string lagi (misal object atau array), kita sudah selesai
      if (typeof parsed !== 'string') {
        break;
      }
    } catch {
      // Jika JSON.parse gagal, hentikan loop dan gunakan nilai terakhir yang berhasil
      break;
    }
  }

  // Jika depth > 0 dan hasil akhirnya adalah object/array atau tipe lain yang bukan string mentah awal
  if (depth > 0 && currentVal !== rawString) {
    return {
      value: currentVal,
      isParsed: true,
      rawString,
      depth,
    };
  }

  return {
    value: val,
    isParsed: false,
    depth: 0,
  };
}
