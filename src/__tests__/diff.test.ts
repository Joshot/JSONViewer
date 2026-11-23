import { describe, it, expect } from 'vitest';
import { isDeepEqual, compareSelectedRows, diffTwoJsons, getDivergentColumns } from '../lib/diff';

describe('isDeepEqual', () => {
  it('harus membandingkan nilai primitif secara akurat', () => {
    expect(isDeepEqual(1, 1)).toBe(true);
    expect(isDeepEqual(1, 2)).toBe(false);
    expect(isDeepEqual('a', 'a')).toBe(true);
    expect(isDeepEqual('a', 'b')).toBe(false);
    expect(isDeepEqual(null, null)).toBe(true);
    expect(isDeepEqual(null, undefined)).toBe(false);
  });

  it('harus membandingkan object dan array secara mendalam', () => {
    expect(isDeepEqual({ a: 1, b: [2, 3] }, { a: 1, b: [2, 3] })).toBe(true);
    expect(isDeepEqual({ a: 1, b: [2, 3] }, { a: 1, b: [2, 4] })).toBe(false);
  });
});

describe('compareSelectedRows', () => {
  it('harus mendeteksi perbedaan dan persamaan antar baris yang dipilih', () => {
    const rows = [
      { id: 1, name: 'Alice', role: 'Dev' },
      { id: 2, name: 'Alice', role: 'QA' },
    ];

    const { fields, diffCount, sameCount } = compareSelectedRows(rows);

    expect(diffCount).toBe(2); // id dan role beda
    expect(sameCount).toBe(1); // name sama

    const nameField = fields.find((f) => f.path === 'name');
    expect(nameField?.isDifferent).toBe(false);

    const roleField = fields.find((f) => f.path === 'role');
    expect(roleField?.isDifferent).toBe(true);
  });

  it('harus melakukan deep diff pada field JSON string jika autoParseJson aktif', () => {
    const rows = [
      { Meta: '{"tags":["qc","test"]}' },
      { Meta: '{"tags":["qc"]}' },
    ];

    const { fields, diffCount } = compareSelectedRows(rows, true);
    expect(diffCount).toBeGreaterThanOrEqual(1);
    const tagsField = fields.find((f) => f.path.includes('tags'));
    expect(tagsField?.isDifferent).toBe(true);
  });
});

describe('getDivergentColumns', () => {
  it('harus mengidentifikasi kolom yang memiliki nilai berbeda antar baris', () => {
    const rows = [
      { status: 'OK', group: 'A' },
      { status: 'Not OK', group: 'A' },
      { status: 'OK', group: 'A' },
    ];

    const divergent = getDivergentColumns(rows, ['status', 'group']);
    expect(divergent.has('status')).toBe(true);
    expect(divergent.has('group')).toBe(false);
  });
});

describe('diffTwoJsons', () => {
  it('harus mendeteksi added, removed, dan changed fields', () => {
    const jsonA = {
      name: 'Item 1',
      price: 100,
      oldField: 'old',
    };

    const jsonB = {
      name: 'Item 1',
      price: 150,
      newField: 'new',
    };

    const { diffs, summary } = diffTwoJsons(jsonA, jsonB);

    expect(summary.added).toBe(1); // newField
    expect(summary.removed).toBe(1); // oldField
    expect(summary.changed).toBe(1); // price: 100 -> 150
    expect(summary.same).toBe(1); // name
  });
});
