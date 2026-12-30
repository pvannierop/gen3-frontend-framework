import type { MRT_Row, MRT_RowData } from 'mantine-react-table-open';
import { defaultStringSort } from './sorting';

const row = (value: unknown) =>
  ({ getValue: () => value }) as unknown as MRT_Row<MRT_RowData>;

const compare = defaultStringSort() as (
  a: MRT_Row<MRT_RowData>,
  b: MRT_Row<MRT_RowData>,
  columnId: string,
) => number;

// the table's accessor gives each value as a list
const sorted = (values: unknown[]) =>
  values
    .map((value) => row([value]))
    .sort((a, b) => compare(a, b, 'name'))
    .map((r) => r.getValue<unknown[]>('name')[0]);

describe('defaultStringSort', () => {
  it('compares numbers in text as numbers', () => {
    expect(
      sorted(['Release 21.0', 'Release 9.1', 'Release 10.1', 'Release 1.0.1']),
    ).toEqual(['Release 1.0.1', 'Release 9.1', 'Release 10.1', 'Release 21.0']);
  });

  it('sorts text without numbers alphabetically, whatever the case', () => {
    expect(sorted(['Prostate', 'bladder', 'Breast'])).toEqual([
      'bladder',
      'Breast',
      'Prostate',
    ]);
  });

  it('puts missing values first', () => {
    expect(sorted(['b', undefined, 'a', null])).toEqual([
      undefined,
      null,
      'a',
      'b',
    ]);
  });

  it('compares equal values as equal', () => {
    expect(compare(row(['a']), row(['a']), 'name')).toBe(0);
    expect(compare(row('a'), row('a'), 'name')).toBe(0);
  });
});
