import React from 'react';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { render } from '../../utils/testing/render';
import FilterSummary from './FilterSummary';
import { getActiveFilters } from './utils';
import { SearchCombination } from './Search/types';

const props = {
  hits: 3,
  total: 23,
  filters: [] as string[],
  searchTerm: '',
  onShowAll: jest.fn(),
};

describe('FilterSummary', () => {
  it('says how many data sets are shown, and why', () => {
    render(
      <FilterSummary
        {...props}
        filters={['Latest', 'Public']}
        searchTerm="lung"
      />,
    );
    expect(screen.getByRole('status')).toHaveTextContent(
      'Showing 3 of 23 data sets · Filters: Latest, Public · Search: “lung”',
    );
  });

  it('leaves out the filter and the search when there are none', () => {
    render(<FilterSummary {...props} />);
    expect(screen.getByRole('status').textContent).toBe(
      'Showing 3 of 23 data sets',
    );
  });

  it('shows all when asked to', async () => {
    const onShowAll = jest.fn();
    render(<FilterSummary {...props} onShowAll={onShowAll} />);
    await userEvent.click(screen.getByRole('button', { name: 'Show all' }));
    expect(onShowAll).toHaveBeenCalledTimes(1);
  });

  it.each([[23], [undefined]])(
    'renders nothing when nothing is hidden or the total is unknown (%s)',
    (total) => {
      render(<FilterSummary {...props} hits={23} total={total} />);
      expect(screen.queryByRole('status')).toBeNull();
    },
  );
});

describe('getActiveFilters', () => {
  it('names the selected tags, advanced search values and data access', () => {
    expect(
      getActiveFilters(
        { Latest: true, Public: false },
        {
          operation: SearchCombination.and,
          filters: { disease: { Lung: true, Breast: false } },
        },
        true,
      ),
    ).toEqual(['Latest', 'Lung', 'Data access']);
  });

  it('is empty without filters', () => {
    expect(
      getActiveFilters(
        {},
        { operation: SearchCombination.and, filters: {} },
        false,
      ),
    ).toEqual([]);
  });
});
