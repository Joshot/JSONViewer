import { describe, it, expect } from 'vitest';
import {
  valueKey,
  normalizeForCompare,
  analyzeColumns,
  groupSimilarRows,
  rowSimilarity,
  detectUniqueColumns,
} from '../lib/similarity';
import { SimilarityOptions } from '../types';

describe('valueKey & normalizeForCompare', () => {
  it('harus menganggap angka desimal dan integer bernilai sama (289800.0 vs 289800)', () => {
    const key1 = valueKey(289800.0);
    const key2 = valueKey(289800);
    expect(key1).toBe(key2);
  });

  it('harus membedakan null dengan key yang tidak ada (undefined)', () => {
    const keyNull = valueKey(null);
    const keyUndefined = valueKey(undefined);
    expect(keyNull).not.toBe(keyUndefined);
    expect(keyNull).toBe('__NULL_VAL__');
    expect(keyUndefined).toBe('__UNDEFINED_KEY__');
  });

  it('harus menghasilkan key yang sama untuk object dengan urutan key berbeda', () => {
    const objA = { name: 'Alpha', count: 10, meta: { active: true, tag: 'v1' } };
    const objB = { count: 10, name: 'Alpha', meta: { tag: 'v1', active: true } };

    expect(valueKey(objA)).toBe(valueKey(objB));
  });

  it('harus menghasilkan key yang sama untuk string JSON dengan urutan key berbeda', () => {
    const strA = '{"a":1,"b":2}';
    const strB = '{"b":2,"a":1}';

    expect(valueKey(strA)).toBe(valueKey(strB));
  });

  it('harus mengabaikan spasi di ujung string (trim)', () => {
    expect(valueKey('  251000814 ')).toBe(valueKey('251000814'));
  });
});

describe('analyzeColumns (Level 1)', () => {
  const options: SimilarityOptions = {
    enabled: true,
    threshold: 0.9,
    ignoredColumns: [],
    applyIgnoredToLevel1And2: false,
    sortByGroup: false,
  };

  it('harus mendeteksi kolom yang nilainya sama di seluruh baris', () => {
    const rows = [
      { PONo: '251000814', Item: 'BTL 20', Qty: 100 },
      { PONo: '251000814', Item: 'BTL 20', Qty: 200 },
      { PONo: '251000814', Item: 'BTL 30', Qty: 100 },
    ];
    const columns = ['PONo', 'Item', 'Qty'];

    const { level1IdenticalColumns } = analyzeColumns(rows, columns, options);

    expect(level1IdenticalColumns.has('PONo')).toBe(true);
    expect(level1IdenticalColumns.has('Item')).toBe(false);
    expect(level1IdenticalColumns.has('Qty')).toBe(false);
  });

  it('tidak boleh menganggap identik jika key hilang di salah satu baris', () => {
    const rows = [
      { PONo: '251000814', Extra: 'Yes' },
      { PONo: '251000814' }, // Extra undefined
    ];
    const columns = ['PONo', 'Extra'];

    const { level1IdenticalColumns } = analyzeColumns(rows, columns, options);

    expect(level1IdenticalColumns.has('PONo')).toBe(true);
    expect(level1IdenticalColumns.has('Extra')).toBe(false);
  });
});

describe('rowSimilarity & groupSimilarRows (Level 3)', () => {
  const rows = [
    { GRPONo: 101, DocEntry: 1, PONo: 'PO-01', UoM: 'PCS', Qty: 50 },
    { GRPONo: 102, DocEntry: 2, PONo: 'PO-01', UoM: 'PCS', Qty: 50 },
    { GRPONo: 103, DocEntry: 3, PONo: 'PO-02', UoM: 'BOX', Qty: 20 },
  ];
  const columns = ['GRPONo', 'DocEntry', 'PONo', 'UoM', 'Qty'];

  it('harus menghitung kemiripan baris dengan benar', () => {
    // Baris 0 dan Baris 1: beda di GRPONo dan DocEntry (3 sama dari 5 = 60%)
    const sim = rowSimilarity(rows[0], rows[1], columns);
    expect(sim.matchingCount).toBe(3);
    expect(sim.totalCount).toBe(5);
    expect(sim.similarity).toBeCloseTo(0.6);
    expect(sim.differentFields).toEqual(['GRPONo', 'DocEntry']);
  });

  it('harus menjadi 100% sama (Sama Persis) jika kolom GRPONo dan DocEntry diabaikan', () => {
    const evaluated = ['PONo', 'UoM', 'Qty'];
    const sim = rowSimilarity(rows[0], rows[1], evaluated);
    expect(sim.similarity).toBe(1.0);
    expect(sim.differentFields.length).toBe(0);
  });

  it('harus mengelompokkan baris mirip sesuai threshold dan mengabaikan kolom tertentu', () => {
    const options: SimilarityOptions = {
      enabled: true,
      threshold: 0.9,
      ignoredColumns: ['GRPONo', 'DocEntry'],
      applyIgnoredToLevel1And2: false,
      sortByGroup: false,
    };

    const { groups, rowSimilarityMap } = groupSimilarRows(rows, columns, options);

    // Baris 0 dan Baris 1 menjadi 1 kelompok (A) yang Sama Persis (100%)
    expect(groups.length).toBe(1);
    expect(groups[0].rowIndices).toEqual([0, 1]);
    expect(groups[0].isExact).toBe(true);
    expect(groups[0].similarityPercent).toBe(100);

    // Baris 2 tidak berpasangan
    expect(rowSimilarityMap.has(2)).toBe(false);
  });
});

describe('detectUniqueColumns', () => {
  it('harus mendeteksi kolom yang nilainya selalu unik di seluruh baris (>= 3 baris)', () => {
    const rows = [
      { GRPONo: 1, Code: 'A' },
      { GRPONo: 2, Code: 'A' },
      { GRPONo: 3, Code: 'B' },
    ];
    const columns = ['GRPONo', 'Code'];

    const unique = detectUniqueColumns(rows, columns);
    expect(unique).toEqual(['GRPONo']);
  });
});
