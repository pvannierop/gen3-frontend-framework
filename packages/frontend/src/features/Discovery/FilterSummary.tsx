import type { ReactElement } from 'react';
import React from 'react';
import { Anchor, Text } from '@mantine/core';

export interface FilterSummaryProps {
  /** number of studies shown */
  hits: number;
  /** number of studies without any search or filter */
  total?: number;
  /** names of the active filters */
  filters: ReadonlyArray<string>;
  searchTerm: string;
  onShowAll: () => void;
}

/**
 * One line that says how many studies the search and filters leave, and which these are.
 * "Show all" is there when there is a search or filter to clear, or studies are hidden.
 */
const FilterSummary = ({
  hits,
  total,
  filters,
  searchTerm,
  onShowAll,
}: FilterSummaryProps): ReactElement | null => {
  if (total === undefined) return null;

  const canShowAll = hits < total || filters.length > 0 || searchTerm !== '';

  const parts = [
    `Showing ${hits.toLocaleString()} of ${total.toLocaleString()} data sets`,
    ...(filters.length > 0
      ? [`${filters.length > 1 ? 'Filters' : 'Filter'}: ${filters.join(', ')}`]
      : []),
    ...(searchTerm ? [`Search: \u201c${searchTerm}\u201d`] : []),
  ];

  return (
    <div className="flex flex-wrap items-baseline gap-x-2 mb-2">
      <Text size="sm" role="status">
        {parts.join(' \u00b7 ')}
      </Text>
      {canShowAll && (
        <Anchor component="button" type="button" size="sm" onClick={onShowAll}>
          Show all
        </Anchor>
      )}
    </div>
  );
};

export default FilterSummary;
