import type { JSONObject } from '@gen3/core';
import sortByOrderField from './sortByOrderField';

const ids = (data: Array<JSONObject>) => data.map(({ id }) => id);

describe('sortByOrderField', () => {
  it('sorts numerically on sort_order by default', () => {
    const data = [
      { id: 'c', sort_order: 10 },
      { id: 'b', sort_order: 2 },
      { id: 'a', sort_order: 0 },
    ];
    expect(ids(sortByOrderField(data))).toEqual(['a', 'b', 'c']);
    expect(ids(sortByOrderField(data, { tableConfig: {} }))).toEqual([
      'a',
      'b',
      'c',
    ]);
  });

  it('sorts on the configured field, which can be nested', () => {
    const data = [
      { id: 'b', sort_order: 1, rank: 2, info: { rank: 1 } },
      { id: 'a', sort_order: 2, rank: 1, info: { rank: 2 } },
    ];
    expect(
      ids(sortByOrderField(data, { tableConfig: { sortOrderField: 'rank' } })),
    ).toEqual(['a', 'b']);
    expect(
      ids(
        sortByOrderField(data, {
          tableConfig: { sortOrderField: 'info.rank' },
        }),
      ),
    ).toEqual(['b', 'a']);
  });

  it('accepts strings of digits', () => {
    const data = [
      { id: 'b', sort_order: '10' },
      { id: 'a', sort_order: '9' },
    ];
    expect(ids(sortByOrderField(data))).toEqual(['a', 'b']);
  });

  it('puts missing and invalid values last, in their original order', () => {
    const data = [
      { id: 'missing' },
      { id: 'text', sort_order: 'first' },
      { id: 'b', sort_order: 2 },
      { id: 'negative', sort_order: -1 },
      { id: 'fraction', sort_order: 1.5 },
      { id: 'empty', sort_order: '' },
      { id: 'null', sort_order: null },
      { id: 'a', sort_order: 1 },
    ] as Array<JSONObject>;
    expect(ids(sortByOrderField(data))).toEqual([
      'a',
      'b',
      'missing',
      'text',
      'negative',
      'fraction',
      'empty',
      'null',
    ]);
  });

  it('keeps the order of equal numbers', () => {
    const data = [
      { id: 'z', sort_order: 1 },
      { id: 'y', sort_order: 1 },
      { id: 'x', sort_order: 0 },
    ];
    expect(ids(sortByOrderField(data))).toEqual(['x', 'z', 'y']);
  });

  it('returns the input itself when no study has a number', () => {
    const data: Array<JSONObject> = [
      { id: 'b' },
      { id: 'a', sort_order: 'n/a' },
    ];
    expect(sortByOrderField(data)).toBe(data);
  });

  it('does not modify the input', () => {
    const data = Object.freeze([
      { id: 'b', sort_order: 2 },
      { id: 'a', sort_order: 1 },
    ]) as unknown as Array<JSONObject>;
    expect(ids(sortByOrderField(data))).toEqual(['a', 'b']);
    expect(ids(data)).toEqual(['b', 'a']);
  });
});
