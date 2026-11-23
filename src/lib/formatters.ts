import { DateLocale, NumberLocale } from '@/types';
import { ISO_DATE_REGEX } from './detectType';

// Daftar singkatan bulan bahasa Indonesia dan Inggris
const MONTH_NAMES_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const MONTH_NAMES_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Daftar kata kunci default untuk kolom ID yang tidak boleh diformat dengan pemisah ribuan
export const DEFAULT_ID_KEYWORDS = ['no', 'entry', 'code', 'id', 'num'];

/**
 * Memeriksa apakah nama kolom termasuk kolom ID yang dikecualikan dari format pemisah ribuan
 */
export function isExemptIdColumn(columnName?: string, keywords: string[] = DEFAULT_ID_KEYWORDS): boolean {
  if (!columnName) return false;
  const lower = columnName.toLowerCase();
  return keywords.some((kw) => lower.includes(kw.toLowerCase()));
}

/**
 * Memformat string ISO tanggal menjadi tampilan yang ramah.
 * Menghindari bug pergeseran hari akibat UTC dengan mem-parsing komponen tanggal secara langsung
 * (tanpa langsung menyerahkan ke new Date() yang dapat menggeser tanggal pada timezone lokal).
 * 
 * Contoh:
 * - "2025-08-19T00:00:00" -> "19 Agu 2025" (ID) atau "19 Aug 2025" (EN)
 * - "2025-08-19T14:30:00" -> "19 Agu 2025, 14:30"
 */
export function formatDate(isoStr: string, locale: DateLocale = 'en-US'): string {
  if (!isoStr || typeof isoStr !== 'string') return '';

  const match = isoStr.trim().match(ISO_DATE_REGEX);
  if (!match) return isoStr;

  const year = parseInt(match[0].slice(0, 4), 10);
  const month = parseInt(match[1], 10); // 1-12
  const day = parseInt(match[2], 10);

  const monthNames = locale === 'id-ID' ? MONTH_NAMES_ID : MONTH_NAMES_EN;
  const monthStr = monthNames[month - 1] || `${month}`;

  const hourStr = match[4];
  const minuteStr = match[5];
  const secondStr = match[6];

  const hasTime = hourStr !== undefined && minuteStr !== undefined;
  const isMidnight = !hasTime || (hourStr === '00' && minuteStr === '00' && (!secondStr || secondStr === '00'));

  if (isMidnight) {
    return `${day} ${monthStr} ${year}`;
  }

  return `${day} ${monthStr} ${year}, ${hourStr}:${minuteStr}`;
}

/**
 * Memformat angka dengan pemisah ribuan dan desimal sesuai locale.
 * - id-ID: pemisah ribuan titik (.), pemisah desimal koma (,)
 * - en-US: pemisah ribuan koma (,), pemisah desimal titik (.)
 * 
 * Jika kolom merupakan kolom ID (misal GRPONo, LineNumPO) dan exemptIdColumns aktif,
 * angka ditampilkan apa adanya tanpa pemisah ribuan.
 */
export function formatNumber(
  val: number,
  locale: NumberLocale = 'id-ID',
  isIdColumn: boolean = false
): string {
  if (isNaN(val) || !isFinite(val)) return String(val);

  // Jika kolom ID, jangan beri pemisah ribuan
  if (isIdColumn) {
    return String(val);
  }

  // Gunakan Intl.NumberFormat dengan batas desimal maksimal 4 digit tanpa memotong desimal asli
  try {
    const formatter = new Intl.NumberFormat(locale, {
      minimumFractionDigits: 0,
      maximumFractionDigits: 4,
    });
    return formatter.format(val);
  } catch {
    return String(val);
  }
}
