import { describe, it, expect } from 'vitest';
import { formatDate, formatNumber, isExemptIdColumn } from '../lib/formatters';

describe('formatDate', () => {
  it('harus memformat tanggal ISO tengah malam ke format tanggal saja (EN)', () => {
    const res = formatDate('2025-08-19T00:00:00', 'en-US');
    expect(res).toBe('19 Aug 2025');
  });

  it('harus memformat tanggal ISO tengah malam ke format tanggal saja (ID)', () => {
    const res = formatDate('2025-08-19T00:00:00', 'id-ID');
    expect(res).toBe('19 Agu 2025');
  });

  it('harus memformat tanggal ISO dengan jam bukan tengah malam (EN)', () => {
    const res = formatDate('2025-08-19T14:30:00', 'en-US');
    expect(res).toBe('19 Aug 2025, 14:30');
  });

  it('harus memformat tanggal ISO dengan jam bukan tengah malam (ID)', () => {
    const res = formatDate('2025-08-19T14:30:00', 'id-ID');
    expect(res).toBe('19 Agu 2025, 14:30');
  });

  it('harus menangani format tanggal pendek YYYY-MM-DD', () => {
    const res = formatDate('2025-08-19', 'en-US');
    expect(res).toBe('19 Aug 2025');
  });

  it('tidak boleh menggeser tanggal karena timezone (mencegah UTC drift)', () => {
    // String tanpa timezone tidak boleh bergeser hari ke 18 atau 20
    const res = formatDate('2025-08-19T00:00:00');
    expect(res).toContain('19');
  });
});

describe('formatNumber', () => {
  it('harus memformat angka ribuan sesuai locale id-ID (titik ribuan)', () => {
    const res = formatNumber(289800.0, 'id-ID', false);
    // id-ID menggunakan titik sebagai pemisah ribuan
    expect(res).toBe('289.800');
  });

  it('harus memformat angka ribuan sesuai locale en-US (koma ribuan)', () => {
    const res = formatNumber(289800.0, 'en-US', false);
    expect(res).toBe('289,800');
  });

  it('harus mempertahankan desimal asli tanpa pembulatan seenaknya', () => {
    const res = formatNumber(12.5, 'en-US', false);
    expect(res).toBe('12.5');
  });

  it('tidak boleh memberi pemisah ribuan pada kolom ID jika isIdColumn = true', () => {
    const res = formatNumber(251007784, 'id-ID', true);
    expect(res).toBe('251007784');
  });
});

describe('isExemptIdColumn', () => {
  it('harus mendeteksi kolom yang mengandung kata kunci ID', () => {
    expect(isExemptIdColumn('GRPONo')).toBe(true);
    expect(isExemptIdColumn('DocEntryGRPO')).toBe(true);
    expect(isExemptIdColumn('ItemCode')).toBe(true);
    expect(isExemptIdColumn('LineNumPO')).toBe(true);
    expect(isExemptIdColumn('VendorID')).toBe(true);
  });

  it('tidak boleh mengecualikan kolom biasa seperti Quantity atau Price', () => {
    expect(isExemptIdColumn('Quantity')).toBe(false);
    expect(isExemptIdColumn('Price')).toBe(false);
    expect(isExemptIdColumn('POQuantity')).toBe(false);
  });
});
