import type { MRT_RowData, MRT_SortingFn } from 'mantine-react-table-open';

export const createNumericSort =
  <TData extends MRT_RowData = MRT_RowData>(): MRT_SortingFn<TData> =>
  (rowA, rowB, columnId) => {
    return (
      (rowA.getValue<number>(columnId) ?? 0) -
      (rowB.getValue<number>(columnId) ?? 0)
    );
  };

// numbers inside text compare as numbers, so "9.1" comes before "21.0"
const naturalOrder = new Intl.Collator('en', { numeric: true });

/** The text to compare, as the cell value can be a list of values; '' for no value */
const toText = (value: unknown): string =>
  Array.isArray(value) ? value.join(', ') : String(value ?? '');

export const defaultStringSort =
  <TData extends MRT_RowData = MRT_RowData>(): MRT_SortingFn<TData> =>
  (rowA, rowB, columnId) =>
    naturalOrder.compare(
      toText(rowA.getValue(columnId)),
      toText(rowB.getValue(columnId)),
    );
