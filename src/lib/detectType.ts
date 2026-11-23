import { ValueType, StatusCategory } from '@/types';

/**
 * Regex ketat untuk mendeteksi tanggal ISO 8601 yang valid.
 * Contoh valid:
 * - 2025-08-19
 * - 2025-08-19T00:00:00
 * - 2025-08-19T14:30:00Z
 * - 2025-08-19T14:30:00.123
 * - 2025-08-19T14:30:00+07:00
 * String angka seperti "251000814" TIDAK akan cocok dengan regex ini.
 */
export const ISO_DATE_REGEX = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])([T ](\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?(Z|[+-]\d{2}(?::?\d{2})?)?)?$/;

/**
 * Memeriksa apakah suatu string merupakan representasi tanggal ISO yang valid
 */
export function isIsoDateString(val: unknown): boolean {
  if (typeof val !== 'string') return false;
  const trimmed = val.trim();
  // Panjang minimal format tanggal YYYY-MM-DD adalah 10 karakter
  if (trimmed.length < 10) return false;
  return ISO_DATE_REGEX.test(trimmed);
}

/**
 * Memeriksa apakah suatu string hanya berisi digit angka (numeric string, misal "251000814")
 */
export function isNumericString(val: unknown): boolean {
  if (typeof val !== 'string') return false;
  const trimmed = val.trim();
  // Hanya digit, tidak kosong, dan tidak diawali tanda +/- selain digit
  return /^\d+$/.test(trimmed);
}

/**
 * Memeriksa apakah nama kolom mengindikasikan status (case-insensitive)
 * Contoh: "status", "QCStatus", "ReturnStatus", "approval_status"
 */
export function isStatusColumn(columnName?: string): boolean {
  if (!columnName) return false;
  return /status/i.test(columnName);
}

/**
 * Mengelompokkan teks status ke kategori warna:
 * - success (hijau): OK, Success, Approved, Done, Active, Closed
 * - danger (merah): Not OK, Failed, Error, Rejected
 * - warning (kuning): Pending, Open, Waiting
 * - neutral (abu-abu): selain itu
 */
export function getStatusCategory(value: unknown): StatusCategory {
  if (typeof value !== 'string') return 'neutral';
  const val = value.trim().toLowerCase();

  const successKeywords = ['ok', 'success', 'approved', 'done', 'active', 'closed'];
  const dangerKeywords = ['not ok', 'failed', 'error', 'rejected'];
  const warningKeywords = ['pending', 'open', 'waiting'];

  if (dangerKeywords.includes(val)) return 'danger';
  if (successKeywords.includes(val)) return 'success';
  if (warningKeywords.includes(val)) return 'warning';

  return 'neutral';
}

/**
 * Deteksi tipe data nilai untuk menentukan komponen penampil (CellRenderer)
 */
export function detectType(value: unknown, columnName?: string): ValueType {
  if (value === null) return 'null';
  if (value === undefined) return 'undefined';

  if (typeof value === 'boolean') return 'boolean';
  if (typeof value === 'number') return 'number';

  if (typeof value === 'string') {
    // 1. Cek apakah ini kolom status atau cocok dengan format status
    if (isStatusColumn(columnName)) {
      return 'status';
    }

    // 2. Cek apakah ini string tanggal ISO
    if (isIsoDateString(value)) {
      return 'date';
    }

    // 3. Cek apakah string murni digit angka
    if (isNumericString(value)) {
      return 'numeric-string';
    }

    return 'string';
  }

  if (Array.isArray(value)) return 'array';
  if (typeof value === 'object') return 'object';

  return 'string';
}
