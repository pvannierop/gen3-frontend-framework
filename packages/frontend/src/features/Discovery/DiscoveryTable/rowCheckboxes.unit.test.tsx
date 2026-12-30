import React from 'react';
import { screen } from '@testing-library/react';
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

const renderTable = (tableConfig: DiscoveryIndexConfig['tableConfig']) => {
  const config = {
    features: { authorization: {} },
    tableConfig: { expandableRows: true, ...tableConfig },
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
            data={[
              { guid: 'a', name: 'A', files: ['a.txt'] },
              { guid: 'b', name: 'B', files: [] },
            ]}
            hits={2}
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

// the select-all box and the one of each study
const checkboxes = () => screen.queryAllByRole('checkbox');

describe('DiscoveryTable row checkboxes', () => {
  beforeAll(() => registerDiscoveryDefaultCellRenderers());

  it.each([[undefined], [false]])(
    'shows none with selectableRows %s',
    (selectableRows) => {
      renderTable({ selectableRows });
      expect(screen.getByText('A')).toBeInTheDocument();
      expect(checkboxes()).toHaveLength(0);
    },
  );

  it('shows one for every study with selectableRows', () => {
    renderTable({ selectableRows: true });
    expect(checkboxes()).toHaveLength(3);
    checkboxes().forEach((checkbox) => expect(checkbox).toBeEnabled());
  });

  it('enables those of the studies that match selectableRowConfiguration', () => {
    renderTable({
      selectableRowConfiguration: {
        field: 'files',
        compareFunction: 'arrayNotEmpty',
      },
    });
    const [, first, second] = checkboxes();
    expect(checkboxes()).toHaveLength(3);
    expect(first).toBeEnabled();
    expect(second).toBeDisabled();
  });
});
