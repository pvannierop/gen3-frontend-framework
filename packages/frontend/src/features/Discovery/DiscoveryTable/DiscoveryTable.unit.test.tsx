import React from 'react';
import { CoreProvider } from '@gen3/core';
import { render } from '../../../utils/testing/render';
import DiscoveryTable from './DiscoveryTable';
import DiscoveryProvider from '../DiscoveryProvider';
import StudyProvider from '../../Study/StudyProvider';
import { registerDiscoveryDefaultCellRenderers } from './TableRenderers/CellRenderers';
import type { DiscoveryIndexConfig } from '../types';

// the details panel is not part of these tests
jest.mock('../../Study/StudyDetails/StudyDetails', () => ({
  __esModule: true,
  default: () => null,
}));

const renderTable = (growWithPage?: boolean) => {
  const config = {
    features: { authorization: {} },
    tableConfig: { expandableRows: true, growWithPage },
    studyColumns: [{ name: 'Name', field: 'name' }],
    minimalFieldMapping: { uid: 'guid' },
  } as unknown as DiscoveryIndexConfig;
  return render(
    <CoreProvider>
      <DiscoveryProvider
        discoveryConfig={config}
        selectedTags={{}}
        setSelectedTags={jest.fn()}
        selectedAccessLevels={[]}
        setSelectedAccessLevels={jest.fn()}
        enabledAccessLevels={new Set()}
      >
        <StudyProvider>
          <DiscoveryTable
            data={[{ guid: 'a', name: 'A' }]}
            hits={1}
            dataRequestStatus={{
              isFetching: false,
              isLoading: false,
              isUninitialized: false,
              isSuccess: true,
              isError: false,
            }}
            pagination={{ pageIndex: 0, pageSize: 10 }}
            sorting={[]}
            setPagination={jest.fn()}
            setSorting={jest.fn()}
            setSelection={jest.fn()}
            searchTerm=""
            selectedFieldsForSearchIndexing={[]}
            discoveryConfig={config}
          />
        </StudyProvider>
      </DiscoveryProvider>
    </CoreProvider>,
  );
};

// the class that limits the height of the table
const hasScrollBox = (container: HTMLElement) =>
  container
    .querySelector('.mrt-table-container')
    ?.className.includes('root-sticky');

describe('DiscoveryTable', () => {
  beforeAll(() => registerDiscoveryDefaultCellRenderers());

  it('scrolls the rows in their own box by default', () => {
    expect(hasScrollBox(renderTable().container)).toBe(true);
  });

  it('shows the rows at full height with growWithPage', () => {
    expect(hasScrollBox(renderTable(true).container)).toBe(false);
  });
});
