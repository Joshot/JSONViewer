import { describe, it, expect } from 'vitest';
import {
  valueKey,
  normalizeForCompare,
  analyzeColumns,
  findRepeatedValues,
  groupSimilarRows,
  rowSimilarity,
  detectUniqueColumns,
  analyzeSimilarity,
} from '../similarity';
import { SimilarityOptions } from '@/types';
import { SAMPLE_JSON } from '../sample';

const defaultOptions: SimilarityOptions = {
  enabled: true,
  threshold: 0.9,
  ignoredColumns: [],
  applyIgnoredToLevel1And2: false,
  sortByGroup: false,
};

describe('FASE 1: TDD Similarity Test Suite', () => {
  /* =========================================================================
     Dataset A: Semua Berbeda (Kasus yang dilaporkan user)
     ========================================================================= */
  describe('Dataset A: semua berbeda', () => {
    const datasetA = [
      { id: 1, name: 'A', qty: 10, date: '2025-01-01T00:00:00', meta: { x: 1 } },
      { id: 2, name: 'B', qty: 20, date: '2025-02-02T00:00:00', meta: { x: 2 } },
      { id: 3, name: 'C', qty: 30, date: '2025-03-03T00:00:00', meta: { x: 3 } },
    ];
    const columnsA = ['id', 'name', 'qty', 'date', 'meta'];

    it('tidak boleh ada kolom sama di semua baris (Level 1)', () => {
      const res = analyzeSimilarity(datasetA, columnsA, defaultOptions);
      expect(res.level1Columns.length).toBe(0);
      expect(res.level1IdenticalColumns.size).toBe(0);
    });

    it('tidak boleh ada nilai berulang pada sebagian baris (Level 2)', () => {
      const res = analyzeSimilarity(datasetA, columnsA, defaultOptions);
      expect(res.level2Columns.size).toBe(0);
    });

    it('tidak boleh ada kelompok kembar/mirip (Level 3)', () => {
      const res = analyzeSimilarity(datasetA, columnsA, defaultOptions);
      expect(res.level3Groups.length).toBe(0);
      expect(res.rowSimilarityMap.size).toBe(0);
    });

    it('bahkan jika auto-unique diterapkan, tidak boleh menganggap baris kosong mirip 100%', () => {
      // Jika semua kolom diabaikan (karena auto-unique), baris tidak boleh dianggap 100% sama
      const allIgnoredOptions: SimilarityOptions = {
        ...defaultOptions,
        ignoredColumns: ['id', 'name', 'qty', 'date', 'meta'],
      };
      const res = analyzeSimilarity(datasetA, columnsA, allIgnoredOptions);
      expect(res.level3Groups.length).toBe(0);
      expect(res.rowSimilarityMap.size).toBe(0);
    });

    it('rowSimilarity dengan evaluatedColumns kosong harus mengembalikan similarity 0, bukan 1', () => {
      const sim = rowSimilarity(datasetA[0], datasetA[1], []);
      expect(sim.similarity).toBe(0);
    });
  });

  /* =========================================================================
     Complete Linkage vs Transitive Union-Find
     ========================================================================= */
  describe('Complete Linkage vs Transitive Union-Find', () => {
    it('tidak boleh menggabungkan A, B, C ke satu kelompok jika A dan C tidak memenuhi threshold (anti-transitivitas)', () => {
      // 10 kolom.
      // Row 0: a:1, b:1, c:1, d:1, e:1, f:1, g:1, h:1, i:1, j:0
      // Row 1: a:1, b:1, c:1, d:1, e:1, f:1, g:1, h:1, i:0, j:0  (9/10 sama dgn Row 0 = 90%)
      // Row 2: a:1, b:1, c:1, d:1, e:1, f:1, g:1, h:0, i:0, j:0  (9/10 sama dgn Row 1 = 90%)
      // Antara Row 0 dan Row 2: beda di h dan i -> 8/10 = 80% (kurang dari threshold 90%!)
      const rows = [
        { a: 1, b: 1, c: 1, d: 1, e: 1, f: 1, g: 1, h: 1, i: 1, j: 0 },
        { a: 1, b: 1, c: 1, d: 1, e: 1, f: 1, g: 1, h: 1, i: 0, j: 0 },
        { a: 1, b: 1, c: 1, d: 1, e: 1, f: 1, g: 1, h: 0, i: 0, j: 0 },
      ];
      const cols = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j'];
      const res = groupSimilarRows(rows, cols, { ...defaultOptions, threshold: 0.9 });

      // Jika complete linkage, kelompok tidak boleh berisi [0, 1, 2] karena Row 0 dan Row 2 hanya 80% mirip!
      const groupWithAllThree = res.groups.find((g) => g.rowIndices.length === 3);
      expect(groupWithAllThree).toBeUndefined();
    });
  });

  /* =========================================================================
     Dataset B: Semua Baris Identik
     ========================================================================= */
  describe('Dataset B: semua baris identik', () => {
    const datasetB = [
      { id: 1, name: 'Same', status: 'OK' },
      { id: 1, name: 'Same', status: 'OK' },
      { id: 1, name: 'Same', status: 'OK' },
    ];
    const columnsB = ['id', 'name', 'status'];

    it('semua kolom terdeteksi sama di semua baris (Level 1)', () => {
      const res = analyzeSimilarity(datasetB, columnsB, defaultOptions);
      expect(res.level1IdenticalColumns.size).toBe(3);
      expect(res.level1Columns.map((c) => c.column).sort()).toEqual(['id', 'name', 'status']);
    });

    it('menghasilkan 1 kelompok berisi 3 baris dengan status Sama Persis 100%', () => {
      const res = analyzeSimilarity(datasetB, columnsB, defaultOptions);
      expect(res.level3Groups.length).toBe(1);
      expect(res.level3Groups[0].rowIndices).toEqual([0, 1, 2]);
      expect(res.level3Groups[0].isExact).toBe(true);
      expect(res.level3Groups[0].similarityPercent).toBe(100);
    });
  });

  /* =========================================================================
     Dataset C: Sebagian Sama
     ========================================================================= */
  describe('Dataset C: sebagian sama', () => {
    const datasetC = [
      { id: 1, grp: 'X', qty: 5 },
      { id: 2, grp: 'X', qty: 7 },
      { id: 3, grp: 'Y', qty: 5 },
    ];
    const columnsC = ['id', 'grp', 'qty'];

    it('tidak ada kolom sama di semua baris', () => {
      const res = analyzeSimilarity(datasetC, columnsC, defaultOptions);
      expect(res.level1IdenticalColumns.size).toBe(0);
    });

    it('grp memiliki nilai berulang X pada baris 1 dan 2', () => {
      const res = analyzeSimilarity(datasetC, columnsC, defaultOptions);
      const grpLevel2 = res.level2Columns.get('grp');
      expect(grpLevel2).toBeDefined();
      const xGroup = grpLevel2?.repeatedGroups.find((g) => g.value === 'X');
      expect(xGroup).toBeDefined();
      expect(xGroup?.rowIndices).toEqual([0, 1]);
    });

    it('qty memiliki nilai berulang 5 pada baris 1 dan 3', () => {
      const res = analyzeSimilarity(datasetC, columnsC, defaultOptions);
      const qtyLevel2 = res.level2Columns.get('qty');
      expect(qtyLevel2).toBeDefined();
      const fiveGroup = qtyLevel2?.repeatedGroups.find((g) => g.value === 5);
      expect(fiveGroup).toBeDefined();
      expect(fiveGroup?.rowIndices).toEqual([0, 2]);
    });
  });

  /* =========================================================================
     Dataset D: Nested Berbeda Dalam
     ========================================================================= */
  describe('Dataset D: nested berbeda dalam', () => {
    it('harus membedakan object bersarang yang berbeda nilai di level dalam', () => {
      const valA = { a: { b: 1 } };
      const valB = { a: { b: 2 } };
      expect(valueKey(valA)).not.toBe(valueKey(valB));
    });

    it('harus menghasilkan valueKey sama jika key teracak di level dalam', () => {
      const valA = { a: { b: 1, c: 2 } };
      const valB = { a: { c: 2, b: 1 } };
      expect(valueKey(valA)).toBe(valueKey(valB));
    });
  });

  /* =========================================================================
     Dataset E: Kasus Tipe & Edge Cases
     ========================================================================= */
  describe('Dataset E: kasus tipe dan edge cases', () => {
    it('289800.0 vs 289800 = sama', () => {
      expect(valueKey(289800.0)).toBe(valueKey(289800));
    });

    it('"1" (string) vs 1 (number) = BEDA', () => {
      expect(valueKey('1')).not.toBe(valueKey(1));
    });

    it('null vs null = sama', () => {
      expect(valueKey(null)).toBe(valueKey(null));
    });

    it('null vs key tidak ada (undefined) = BEDA', () => {
      expect(valueKey(null)).not.toBe(valueKey(undefined));
    });

    it('key bernama NoRetur/OOS dan a.b terbaca secara langsung tanpa pecah titik/garis miring', () => {
      const row1 = { 'NoRetur/OOS': 'R001', 'a.b': 'val1' };
      const row2 = { 'NoRetur/OOS': 'R001', 'a.b': 'val2' };
      const evaluated = ['NoRetur/OOS', 'a.b'];

      const sim = rowSimilarity(row1, row2, evaluated);
      expect(sim.matchingCount).toBe(1);
      expect(sim.differentFields).toEqual(['a.b']);
    });

    it('baris dengan kolom yang hilang di sebagian baris tidak boleh dianggap identik', () => {
      const rows = [
        { id: 1, code: 'A', extra: 'X' },
        { id: 2, code: 'A' }, // extra hilang
      ];
      const cols = ['id', 'code', 'extra'];
      const res = analyzeSimilarity(rows, cols, defaultOptions);
      expect(res.level1IdenticalColumns.has('code')).toBe(true);
      expect(res.level1IdenticalColumns.has('extra')).toBe(false);
    });

    it('hanya 1 baris data tidak boleh memunculkan Level 1 identical columns', () => {
      const rows = [{ id: 1, name: 'Single' }];
      const cols = ['id', 'name'];
      const res = analyzeSimilarity(rows, cols, defaultOptions);
      expect(res.level1Columns.length).toBe(0);
      expect(res.level1IdenticalColumns.size).toBe(0);
    });
  });

  /* =========================================================================
     Dataset F: Sample Asli Project (4 baris SAP GRPO)
     ========================================================================= */
  describe('Dataset F: sample asli project (4 baris SAP GRPO)', () => {
    const sampleData = JSON.parse(SAMPLE_JSON);
    const rows = sampleData.ReturnMessage as Record<string, unknown>[];
    const columns = Object.keys(rows[0]);

    it('tanpa kolom diabaikan: tidak ada Sama Persis, baris #1/#2 dan #3/#4 mirip ~91-96%, dan TIDAK semua baris masuk 1 kelompok', () => {
      const res = analyzeSimilarity(rows, columns, defaultOptions);

      // Tidak ada yang Sama Persis (100%)
      res.level3Groups.forEach((g) => {
        expect(g.isExact).toBe(false);
      });

      // Baris 1 & 2 mirip, Baris 3 & 4 mirip -> harus 2 kelompok terpisah, BUKAN 1 kelompok berisi 4 baris!
      // Complete linkage mencegah 0,1,2,3 digabung menjadi satu
      const groupContaining0 = res.level3Groups.find((g) => g.rowIndices.includes(0));
      const groupContaining2 = res.level3Groups.find((g) => g.rowIndices.includes(2));

      expect(groupContaining0).toBeDefined();
      expect(groupContaining2).toBeDefined();
      expect(groupContaining0?.groupId).not.toBe(groupContaining2?.groupId);
      expect(groupContaining0?.rowIndices).toEqual([0, 1]);
      expect(groupContaining2?.rowIndices).toEqual([2, 3]);
    });

    it('dengan GRPONo dan DocEntryGRPO diabaikan: baris #1/#2 = kelompok A Sama Persis, baris #3/#4 = kelompok B Sama Persis, A tidak digabung B', () => {
      const optionsWithIgnored: SimilarityOptions = {
        ...defaultOptions,
        ignoredColumns: ['GRPONo', 'DocEntryGRPO'],
      };
      const res = analyzeSimilarity(rows, columns, optionsWithIgnored);

      expect(res.level3Groups.length).toBe(2);
      const groupA = res.level3Groups.find((g) => g.rowIndices.includes(0));
      const groupB = res.level3Groups.find((g) => g.rowIndices.includes(2));

      expect(groupA).toBeDefined();
      expect(groupB).toBeDefined();
      expect(groupA?.groupId).not.toBe(groupB?.groupId);

      expect(groupA?.rowIndices).toEqual([0, 1]);
      expect(groupA?.isExact).toBe(true);
      expect(groupA?.similarityPercent).toBe(100);

      expect(groupB?.rowIndices).toEqual([2, 3]);
      expect(groupB?.isExact).toBe(true);
      expect(groupB?.similarityPercent).toBe(100);
    });

    it('kolom sama di semua baris harus tepat', () => {
      const res = analyzeSimilarity(rows, columns, defaultOptions);
      const identical = res.level1IdenticalColumns;

      // Kolom yang harus sama di semua baris
      expect(identical.has('PONo')).toBe(true);
      expect(identical.has('DocEntryPO')).toBe(true);
      expect(identical.has('ItemDescription')).toBe(true);
      expect(identical.has('Quantity')).toBe(true);
      expect(identical.has('POQuantity')).toBe(true);
      expect(identical.has('UoM')).toBe(true);
      expect(identical.has('QCStatus')).toBe(true);
      expect(identical.has('PODate')).toBe(true);

      // Kolom yang TIDAK boleh sama di semua baris
      expect(identical.has('GRPONo')).toBe(false);
      expect(identical.has('DocEntryGRPO')).toBe(false);
      expect(identical.has('PlanETA')).toBe(false);
      expect(identical.has('LineNumPO')).toBe(false);
    });
  });

  /* =========================================================================
     Test Ambang Batas (Threshold)
     ========================================================================= */
  describe('Test Ambang Batas (Threshold)', () => {
    const rows = [
      { a: 1, b: 2, c: 3, d: 4, e: 5 },
      { a: 1, b: 2, c: 3, d: 4, e: 99 }, // 4/5 = 80% mirip
    ];
    const cols = ['a', 'b', 'c', 'd', 'e'];

    it('threshold 100% (1.0 atau 100) hanya menerima yang identik', () => {
      const resFraction = groupSimilarRows(rows, cols, { ...defaultOptions, threshold: 1.0 });
      expect(resFraction.groups.length).toBe(0);

      const resPercent = groupSimilarRows(rows, cols, { ...defaultOptions, threshold: 100 });
      expect(resPercent.groups.length).toBe(0);
    });

    it('threshold 80% (0.80 atau 80) menerima kemiripan 80%', () => {
      const resFraction = groupSimilarRows(rows, cols, { ...defaultOptions, threshold: 0.8 });
      expect(resFraction.groups.length).toBe(1);

      const resPercent = groupSimilarRows(rows, cols, { ...defaultOptions, threshold: 80 });
      expect(resPercent.groups.length).toBe(1);
    });

    it('threshold 90% (0.90 atau 90) menolak kemiripan 80%', () => {
      const resFraction = groupSimilarRows(rows, cols, { ...defaultOptions, threshold: 0.9 });
      expect(resFraction.groups.length).toBe(0);

      const resPercent = groupSimilarRows(rows, cols, { ...defaultOptions, threshold: 90 });
      expect(resPercent.groups.length).toBe(0);
    });
  });
});
