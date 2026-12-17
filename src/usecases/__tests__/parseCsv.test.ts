import { describe, it, expect } from 'vitest';
import { parseCsv } from '../parseCsv';

describe('parseCsv', () => {
  it('parses simple CSV', () => {
    const csv = 'a;b;c\n1;2;3';
    expect(parseCsv(csv)).toEqual([
      ['a', 'b', 'c'],
      ['1', '2', '3']
    ]);
  });
  it('handles quoted fields and newlines', () => {
    const csv = 'a;"b\nc";d\n1;2;3';
    expect(parseCsv(csv)).toEqual([
      ['a', 'b\nc', 'd'],
      ['1', '2', '3']
    ]);
  });
});
