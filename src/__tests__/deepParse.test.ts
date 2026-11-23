import { describe, it, expect } from 'vitest';
import { deepParseString } from '../lib/deepParse';

describe('deepParseString', () => {
  it('harus mem-parse JSON string tunggal menjadi object', () => {
    const raw = '{"source":"SAP","tags":["qc"]}';
    const res = deepParseString(raw);
    expect(res.isParsed).toBe(true);
    expect(res.value).toEqual({ source: 'SAP', tags: ['qc'] });
    expect(res.depth).toBe(1);
  });

  it('harus mem-parse double stringify JSON', () => {
    const inner = JSON.stringify({ a: 1, b: 'test' });
    const doubleStringified = JSON.stringify(inner); // "\"{\\\"a\\\":1,\\\"b\\\":\\\"test\\\"}\""

    const res = deepParseString(doubleStringified);
    expect(res.isParsed).toBe(true);
    expect(res.value).toEqual({ a: 1, b: 'test' });
    expect(res.depth).toBeGreaterThanOrEqual(2);
  });

  it('harus mem-parse triple stringify JSON', () => {
    const obj = { user: 'admin', active: true };
    const str1 = JSON.stringify(obj);
    const str2 = JSON.stringify(str1);
    const str3 = JSON.stringify(str2);

    const res = deepParseString(str3);
    expect(res.isParsed).toBe(true);
    expect(res.value).toEqual(obj);
  });

  it('tidak boleh mem-parse string teks biasa yang bukan JSON', () => {
    const plain = 'Halo dunia, ini bukan JSON';
    const res = deepParseString(plain);
    expect(res.isParsed).toBe(false);
    expect(res.value).toBe(plain);
  });

  it('tidak boleh error saat memproses string JSON invalid', () => {
    const invalid = '{"a": 1, broken}';
    const res = deepParseString(invalid);
    expect(res.isParsed).toBe(false);
    expect(res.value).toBe(invalid);
  });
});
