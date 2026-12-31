import React from 'react';
import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { JSONObject } from '@gen3/core';
import {
  CoreProvider,
  useGetAggMetadataByIdQuery,
  useGetMetadataByIdQuery,
} from '@gen3/core';
import { render } from '../../../utils/testing/render';
import Discovery from '../Discovery';
import { STUDY_NOT_LOADED_MESSAGE } from '../constants';
import type { DiscoveryConfig, DiscoveryDataLoaderProps } from '../types';
import { registerDiscoveryDataLoader } from '../DataLoaders/registeredDataLoaders';
import { registerDiscoveryDefaultCellRenderers } from '../DiscoveryTable/TableRenderers/CellRenderers';
import { AccessLevel } from '../../../utils';

jest.mock('../ActionBar/ActionBar', () => ({
  __esModule: true,
  default: () => null,
}));

// shows the panel's study and counts how often a panel opens
const openedPanels: Array<JSONObject> = [];
jest.mock('../../Study/StudyDetails/StudyDetails', () => ({
  __esModule: true,
  default: function StudyDetailsStub() {
    const { useStudyContext } = jest.requireActual('../../Study/StudyProvider');
    const { studyDetails } = useStudyContext();
    React.useEffect(() => {
      if (studyDetails.guid) openedPanels.push(studyDetails);
    }, [studyDetails]);
    return null;
  },
}));

const mockAuthz = { '/open': [{ service: '*', method: '*' }] };
jest.mock('@gen3/core', () => ({
  ...jest.requireActual('@gen3/core'),
  useGetMetadataByIdQuery: jest.fn(),
  useGetAggMetadataByIdQuery: jest.fn(),
  selectAuthzMappingData: () => mockAuthz,
}));

const RECORDS: Record<string, JSONObject> = {
  REG_LATEST: {
    _guid_type: 'registry',
    gen3_discovery: { guid: 'REG_LATEST', authz: '/open' },
  },
  // not in the table, as when a filter hides it
  REG_LEGACY: {
    _guid_type: 'registry',
    gen3_discovery: { guid: 'REG_LEGACY', authz: '/open' },
  },
  COHORT_1: {
    _guid_type: 'cohorts',
    gen3_discovery: { guid: 'COHORT_1', authz: '/open' },
  },
  SPONSORED_1: {
    _guid_type: 'sponsored',
    gen3_discovery: { guid: 'SPONSORED_1', authz: '/open' },
  },
  // the user has no access, and the configuration doesn't list such studies
  CLOSED: {
    _guid_type: 'cohorts',
    gen3_discovery: { guid: 'CLOSED', authz: '/closed' },
  },
  OTHER_TYPE: { _guid_type: 'other', gen3_discovery: { guid: 'OTHER_TYPE' } },
  NO_TYPE: { gen3_discovery: { guid: 'NO_TYPE', authz: '/open' } },
};

const queryResult = (id: string, { skip }: { skip: boolean }) => {
  const data = skip ? undefined : RECORDS[id];
  return {
    data,
    isUninitialized: skip,
    isFetching: false,
    isLoading: false,
    isSuccess: !!data,
    isError: !skip && !data,
  };
};

const TABLE: Record<string, JSONObject[]> = {
  registry: [{ guid: 'REG_LATEST', name: 'Latest release' }],
  cohorts: [{ guid: 'COHORT_1', name: 'First cohort' }],
};

const tableLoader = jest.fn(({ discoveryConfig }: DiscoveryDataLoaderProps) => {
  const data = TABLE[discoveryConfig.guidType ?? ''] ?? [];
  return {
    data,
    hits: data.length,
    advancedSearchFilterValues: [],
    suggestions: [],
    summaryStatistics: [],
    charts: {},
    dataRequestStatus: {
      isUninitialized: false,
      isFetching: false,
      isLoading: false,
      isSuccess: true,
      isError: false,
    },
  };
});

const tab = (label: string, guidType: string, itemLoader?: string) => ({
  label,
  guidType,
  authz: [],
  features: {
    pageTitle: {},
    authorization: {
      enabled: true,
      supportedValues: { accessible: { enabled: true, menuText: '' } },
    },
    dataLoader: { dataFetchFunction: 'permalinkTest' },
    itemLoader,
    search: { searchBar: { enabled: true, inputSubtitle: '' } },
  },
  aggregations: [],
  tags: { tagCategories: [] },
  tableConfig: { expandableRows: true },
  studyColumns: [{ name: 'Name', field: 'name' }],
  minimalFieldMapping: {
    authzField: 'authz',
    tagsListField: 'tags',
    uid: 'guid',
  },
});

const config = (itemLoader?: string, tabs = 3) =>
  ({
    metadataConfig: [
      tab('Registry', 'registry', itemLoader),
      tab('Cohorts', 'cohorts', itemLoader),
      tab('Sponsored', 'sponsored', itemLoader),
    ].slice(0, tabs),
  }) as unknown as DiscoveryConfig;

const openPage = async (path: string, discoveryConfig: DiscoveryConfig) => {
  window.history.pushState({}, '', path);
  render(
    <CoreProvider>
      <Discovery discoveryConfig={discoveryConfig} />
    </CoreProvider>,
  );
  // let the debounced search terms settle
  await act(() => new Promise((resolve) => setTimeout(resolve, 300)));
};

const selectedTab = () =>
  document.querySelector('[role="tab"][aria-selected="true"]')?.textContent;

const searchedKeywords = () =>
  tableLoader.mock.calls.flatMap(
    ([{ searchTerms }]) => searchTerms.keyword.keywords,
  );

// each test renders the whole page
jest.setTimeout(30000);

describe('Discovery opened with a study id in the URL', () => {
  beforeAll(() => {
    registerDiscoveryDefaultCellRenderers();
    registerDiscoveryDataLoader('permalinkTest', tableLoader as never);
  });

  beforeEach(() => {
    openedPanels.length = 0;
    tableLoader.mockClear();
    jest.mocked(useGetMetadataByIdQuery).mockClear();
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    jest
      .mocked(useGetMetadataByIdQuery)
      .mockImplementation(queryResult as never);
    jest
      .mocked(useGetAggMetadataByIdQuery)
      .mockImplementation(queryResult as never);
  });

  afterEach(() => {
    jest.restoreAllMocks();
    window.history.pushState({}, '', '/');
  });

  it.each([
    ['REG_LATEST', 'Registry'],
    ['REG_LEGACY', 'Registry'],
    ['COHORT_1', 'Cohorts'],
    ['SPONSORED_1', 'Sponsored'],
  ])('opens %s once, on the tab %s', async (id, label) => {
    await openPage(`/Discovery/${id}`, config('MDSAllLocal'));

    expect(selectedTab()).toBe(label);
    expect(openedPanels.map(({ guid }) => guid)).toEqual([id]);
    expect(searchedKeywords()).toEqual([]);
    expect(screen.queryByText(STUDY_NOT_LOADED_MESSAGE)).toBeNull();
  });

  it('accepts a slash at the end of the URL', async () => {
    await openPage('/Discovery/COHORT_1/', config('MDSAllLocal'));

    expect(selectedTab()).toBe('Cohorts');
    expect(openedPanels.map(({ guid }) => guid)).toEqual(['COHORT_1']);
  });

  it('gives the opened study its access level', async () => {
    await openPage('/Discovery/COHORT_1', config('MDSAllLocal'));

    expect(openedPanels[0].__accessible).toBe(AccessLevel.ACCESSIBLE);
  });

  it('shows one message for an unknown id', async () => {
    await openPage('/Discovery/UNKNOWN', config('MDSAllLocal'));

    expect(selectedTab()).toBe('Registry');
    expect(screen.getAllByText(STUDY_NOT_LOADED_MESSAGE)).toHaveLength(1);
    expect(openedPanels).toEqual([]);
    expect(searchedKeywords()).toEqual([]);
  });

  it.each(['UNKNOWN', 'CLOSED', 'OTHER_TYPE'])(
    'shows the configured message once for %s',
    async (id) => {
      const message = 'Unable to load this data set.';
      await openPage(`/Discovery/${id}`, {
        ...config('MDSAllLocal'),
        studyNotLoadedMessage: message,
      });

      expect(screen.getAllByText(message)).toHaveLength(1);
      expect(screen.queryByText(STUDY_NOT_LOADED_MESSAGE)).toBeNull();
    },
  );

  it('shows one message for a study whose access level is not listed', async () => {
    await openPage('/Discovery/CLOSED', config('MDSAllLocal'));

    expect(selectedTab()).toBe('Cohorts');
    expect(screen.getAllByText(STUDY_NOT_LOADED_MESSAGE)).toHaveLength(1);
    expect(openedPanels).toEqual([]);
  });

  it('shows one message for a study that no tab lists', async () => {
    await openPage('/Discovery/OTHER_TYPE', config('MDSAllLocal'));

    expect(screen.getAllByText(STUDY_NOT_LOADED_MESSAGE)).toHaveLength(1);
    expect(openedPanels).toEqual([]);
  });

  it('opens a study without a type on the first tab', async () => {
    await openPage('/Discovery/NO_TYPE', config('MDSAllLocal'));

    expect(selectedTab()).toBe('Registry');
    expect(openedPanels.map(({ guid }) => guid)).toEqual(['NO_TYPE']);
  });

  it('reads the record from the aggregate MDS with its item loader', async () => {
    await openPage('/Discovery/COHORT_1', config('AggMDSAllLocal'));

    expect(selectedTab()).toBe('Cohorts');
    expect(openedPanels.map(({ guid }) => guid)).toEqual(['COHORT_1']);
    jest
      .mocked(useGetMetadataByIdQuery)
      .mock.calls.forEach(([, options]) =>
        expect(options).toEqual({ skip: true }),
      );
  });

  it('keeps the tab the user selects afterwards', async () => {
    await openPage('/Discovery/COHORT_1', config('MDSAllLocal'));
    await userEvent.click(screen.getByRole('tab', { name: 'Registry' }));

    expect(selectedTab()).toBe('Registry');
    expect(openedPanels).toHaveLength(1);
  });

  it('opens the study on a page without tabs', async () => {
    await openPage('/Discovery/REG_LEGACY', config('MDSAllLocal', 1));

    expect(openedPanels.map(({ guid }) => guid)).toEqual(['REG_LEGACY']);
    expect(searchedKeywords()).toEqual([]);
  });

  it('searches for the study when the tabs have no item loader', async () => {
    await openPage('/Discovery/COHORT_1', config());

    expect(selectedTab()).toBe('Registry');
    expect(new Set(searchedKeywords())).toEqual(new Set(['COHORT_1']));
    expect(openedPanels.map(({ guid }) => guid)).toEqual(['COHORT_1']);
  });

  it('opens nothing without a study id', async () => {
    await openPage('/Discovery', config('MDSAllLocal'));

    expect(selectedTab()).toBe('Registry');
    expect(openedPanels).toEqual([]);
    await waitFor(() =>
      expect(screen.queryByText(STUDY_NOT_LOADED_MESSAGE)).toBeNull(),
    );
  });
});
