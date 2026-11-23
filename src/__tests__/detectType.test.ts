import { describe, it, expect } from 'vitest';
import {
  isIsoDateString,
  isNumericString,
  isStatusColumn,
  getStatusCategory,
  detectType,
} from '../lib/detectType';

describe('isIsoDateString', () => {
  it('harus mengenali format ISO yang valid', () => {
    expect(isIsoDateString('2025-08-19T00:00:00')).toBe(true);
    expect(isIsoDateString('2025-08-19')).toBe(true);
    expect(isIsoDateString('2025-08-19T14:30:00Z')).toBe(true);
    expect(isIsoDateString('2025-08-19T14:30:00.123')).toBe(true);
  });

  it('tidak boleh salah mendeteksi string angka biasa seperti nomor PO', () => {
    expect(isIsoDateString('251000814')).toBe(false);
    expect(isIsoDateString('BTL BA 20 BARU')).toBe(false);
    expect(isIsoDateString('12345')).toBe(false);
  });
});

describe('isNumericString', () => {
  it('harus mengenali string yang hanya berisi digit', () => {
    expect(isNumericString('251000814')).toBe(true);
    expect(isNumericString('00123')).toBe(true);
  });

  it('tidak boleh mengenali string alfanumerik atau desimal', () => {
    expect(isNumericString('PM00179')).toBe(false);
    expect(isNumericString('12.5')).toBe(false);
    expect(isNumericString(' ')).toBe(false);
  });
});

describe('isStatusColumn & getStatusCategory', () => {
  it('harus mengenali kolom status', () => {
    expect(isStatusColumn('status')).toBe(true);
    expect(isStatusColumn('QCStatus')).toBe(true);
    expect(isStatusColumn('ReturnStatus')).toBe(true);
    expect(isStatusColumn('Quantity')).toBe(false);
  });

  it('harus mengelompokkan kategori status dengan benar', () => {
    expect(getStatusCategory('Success')).toBe('success');
    expect(getStatusCategory('OK')).toBe('success');
    expect(getStatusCategory('Approved')).toBe('success');

    expect(getStatusCategory('Not OK')).toBe('danger');
    expect(getStatusCategory('Failed')).toBe('danger');
    expect(getStatusCategory('Error')).toBe('danger');

    expect(getStatusCategory('Pending')).toBe('warning');
    expect(getStatusCategory('Waiting')).toBe('warning');

    expect(getStatusCategory('Unknown')).toBe('neutral');
  });
});

describe('detectType', () => {
  it('harus mendeteksi tipe null dan undefined', () => {
    expect(detectType(null)).toBe('null');
    expect(detectType(undefined)).toBe('undefined');
  });

  it('harus mendeteksi boolean dan number', () => {
    expect(detectType(true)).toBe('boolean');
    expect(detectType(12345)).toBe('number');
  });

  it('harus mendeteksi status, date, dan numeric-string', () => {
    expect(detectType('Not OK', 'QCStatus')).toBe('status');
    expect(detectType('2025-08-19T00:00:00', 'GRPODate')).toBe('date');
    expect(detectType('251000814', 'PONo')).toBe('numeric-string');
  });

  it('harus mendeteksi object dan array', () => {
    expect(detectType({ a: 1 })).toBe('object');
    expect(detectType([1, 2, 3])).toBe('array');
  });
});
