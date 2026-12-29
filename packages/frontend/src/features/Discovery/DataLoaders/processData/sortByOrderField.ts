import type { JSONObject } from '@gen3/core/server';
import { get } from 'lodash';
import type { DiscoveryIndexConfig } from '../../types';

export const DEFAULT_SORT_ORDER_FIELD = 'sort_order';

// A natural number, or a string of digits; anything else has no order
const toOrder = (value: unknown): number | undefined => {
  if (typeof value === 'string' && /^\d+$/.test(value)) return Number(value);
  if (typeof value === 'number' && Number.isInteger(value) && value >= 0)
    return value;
  return undefined;
};

/**
 * Orders the studies by the natural number in tableConfig.sortOrderField, lowest first.
 * Studies without a valid number go last. Ties, and the studies without a number, keep
 * their order. The input is not modified; it is returned as is when no study has a number.
 */
const sortByOrderField = (
  data: Array<JSONObject>,
  discoveryConfig?: Pick<DiscoveryIndexConfig, 'tableConfig'>,
): Array<JSONObject> => {
  const field =
    discoveryConfig?.tableConfig?.sortOrderField ?? DEFAULT_SORT_ORDER_FIELD;
  const ordered = data.map((study) => ({
    study,
    order: toOrder(get(study, field)),
  }));
  if (ordered.every(({ order }) => order === undefined)) return data;

  return ordered
    .sort((a, b) => {
      if (a.order === b.order) return 0;
      if (a.order === undefined) return 1;
      if (b.order === undefined) return -1;
      return a.order - b.order;
    })
    .map(({ study }) => study);
};

export default sortByOrderField;
