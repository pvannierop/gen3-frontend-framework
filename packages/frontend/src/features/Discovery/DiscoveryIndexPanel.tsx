import type { ReactNode } from 'react';
import React, { useMemo, useRef, useState } from 'react';
import DiscoveryTable from './DiscoveryTable/DiscoveryTable';
import { Button, Collapse, Grid, Text } from '@mantine/core';
import AdvancedSearchPanel from './Search/AdvancedSearchPanel';
import type {
  MRT_PaginationState,
  MRT_SortingState,
} from 'mantine-react-table-open';
import { useDebouncedValue, useDisclosure } from '@mantine/hooks';
import ActionBar from './ActionBar/ActionBar';
import {
  getDiscoveryItemDataLoader,
  getDiscoveryItemsDataLoader,
} from './DataLoaders/registeredItemDataLoaders';
import SummaryStatisticPanel from './Statistics/SummaryStatisticPanel';
import { CollapsableCharts } from '../../components/charts';
import { useLoadAllMDSData } from './DataLoaders/MDSAllLocal/DataLoader';
import type { AdvancedSearchTerms } from './Search/types';
import { SearchCombination } from './Search/types';
import SearchInputWithSuggestions from './Search/SearchInputWithSuggestions';
import AiSearch from './Search/AiSearch';
import { getDiscoveryDataLoader } from './DataLoaders/registeredDataLoaders';
import StudyProvider from '../Study/StudyProvider';
import { useDeepCompareMemo } from 'use-deep-compare';
import SearchInputSelectableFields from './Search/SearchInputSelectableFields';
import { DEBOUNCE_DELAY_TIME, SearchMode } from './constants';
import DiscoveryDropdownTagViewer from './DiscoveryDropdownTagViewer';
import {
  getDefaultSelectedTags,
  getDefaultTagPanelOpen,
  isDefaultSearch,
} from './tagSearchDefaults';
import { IoIosArrowDown, IoIosArrowUp, IoIosRefresh } from 'react-icons/io';
import DiscoveryProvider from './DiscoveryProvider';
import FilterSummary from './FilterSummary';
import { useStudyIdFromWindow } from './utils/useStudyIdFromWindow';
import type { DiscoveryIndexConfig } from './types';
import type { AccessLevel } from '../../utils';
import { getActiveFilters, processSupportedAccessLevels } from './utils';

export interface DiscoveryIndexPanelProps {
  configuration: DiscoveryIndexConfig;
  indexSelector: ReactNode | null;
  /**
   * Whether this panel opens the study of the page's URL, when it has an
   * itemLoader. False for the other tabs of a page with multiple tabs.
   */
  isStudyTab?: boolean;
}

/**
 * DiscoveryIndexPanel is a React functional component that renders a discovery panel interface.
 * It includes features such as search, sorting, filtering, charts, export functionality, and a discovery table.
 * The component uses hooks for handling state, API data loading, and interface interactions.
 *
 * @param {Object} props - The properties object passed to the component.
 * @param {Object} props.configuration - Configuration object for setting up the discovery panel.
 * @param {Object} props.configuration.features - Defines enabled features (e.g., search, charts, export).
 * @param {Object} props.configuration.minimalFieldMapping - Field mapping configuration, such as `uid`.
 * @param {JSX.Element} props.indexSelector - React component for selecting an index in the discovery panel.
 * @param {boolean} props.isStudyTab - Whether this panel opens the study of the page's URL (default true).
 *
 * @return {JSX.Element} A fully featured discovery interface including search functionality, a table, charts, filters, and more.
 */

const DiscoveryIndexPanel = ({
  configuration,
  indexSelector,
  isStudyTab = true,
}: DiscoveryIndexPanelProps) => {
  const dataHook = useMemo(
    () =>
      getDiscoveryDataLoader(
        configuration.features.dataLoader?.dataFetchFunction,
      ) ?? useLoadAllMDSData,
    [configuration.features.dataLoader?.dataFetchFunction],
  );
  const [pagination, setPagination] = useState<MRT_PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const [selectedTags, setSelectedTags] = useState<{ [key: string]: boolean }>(
    () => getDefaultSelectedTags(configuration.features.search),
  );

  const enabledAccessLevels = useMemo(
    () => new Set<AccessLevel>(processSupportedAccessLevels(configuration)),
    [configuration],
  );

  const [selectedAccessLevels, setSelectedAccessLevels] = useState<number[]>(
    () => [...enabledAccessLevels],
  );

  const parentDivRef = useRef<HTMLDivElement>(null);
  // resolved from config; stable for the lifetime of the page
  const itemLoader = configuration.features.itemLoader
    ? getDiscoveryItemDataLoader(configuration.features.itemLoader)
    : undefined;
  const studyIdFromWindow = useStudyIdFromWindow();
  // an item loader opens the study by its id, whatever the table shows; without
  // one the study has to be among the table's rows, so search for it
  const [searchBarTerms, setSearchBarTerms] = useState<string[]>(
    studyIdFromWindow && !itemLoader ? [studyIdFromWindow] : [],
  );
  const [debouncedSearchBarTerms] = useDebouncedValue(
    searchBarTerms,
    DEBOUNCE_DELAY_TIME,
  );
  const [selections, setSelections] = useState<string[]>([]); // table selections
  const [sorting, setSorting] = useState<MRT_SortingState>([]);

  const [advancedSearchTerms, setAdvancedSearchTerms] =
    useState<AdvancedSearchTerms>({
      operation: SearchCombination.and,
      filters: {},
    });

  const [advancedSearchKey, setAdvancedSearchKey] = useState(0);

  const searchParam = useDeepCompareMemo(() => {
    return {
      keyword: {
        operator: SearchCombination.and,
        keywords: debouncedSearchBarTerms,
      },
      advancedSearchTerms: advancedSearchTerms,
      selectedTags: selectedTags,
    };
  }, [debouncedSearchBarTerms, advancedSearchTerms, selectedTags]);

  const [selectedFieldsForSearchIndexing, setSelectedFieldsForSearchIndexing] =
    useState([] as string[]);
  const [searchMode, setSearchMode] = useState<SearchMode>(
    SearchMode.FULL_TEXT,
  );

  // Get all required data from the data hook. This includes the metadata, search suggestions, and results, pagination, etc.
  const {
    data,
    hits,
    total,
    dataRequestStatus,
    advancedSearchFilterValues,
    suggestions,
    summaryStatistics,
    charts: chartData,
    tagCategoryData,
  } = dataHook({
    pagination: {
      offset: pagination.pageIndex * pagination.pageSize,
      pageSize: pagination.pageSize,
    },
    searchTerms: searchParam,
    discoveryConfig: configuration,
    sorting,
    selectedFieldsForSearchIndexing: selectedFieldsForSearchIndexing,
    searchMode: searchMode,
    selectedTags: selectedTags,
    selectedAccessLevels: selectedAccessLevels,
  });

  // loads all selected items in one query, for the loaders that have one
  const itemsLoader = configuration.features.itemLoader
    ? getDiscoveryItemsDataLoader(configuration.features.itemLoader)
    : undefined;

  const selectedRecords = useMemo(() => {
    const uidField = configuration.minimalFieldMapping.uid;
    const filterSelectedMembers = (data: Array<Record<string, unknown>>) =>
      data.filter(
        (member) =>
          uidField in member && selections.includes(member[uidField] as string),
      );
    return filterSelectedMembers(data);
  }, [data, configuration.minimalFieldMapping.uid, selections]);

  const [showAdvancedSearch, { toggle: toggleAdvancedSearch }] =
    useDisclosure(false);

  const [isDropdownTagViewerOpen, setIsDropdownTagViewerOpen] = useState(() =>
    getDefaultTagPanelOpen(configuration.features.search),
  );
  const enableSearchBar = configuration.features.search?.searchBar?.enabled;
  const enableSearchableTags =
    configuration.features.search?.tagSearchDropdown?.enabled;
  const enableSearchInputSelectableFields =
    configuration.features.search?.searchBar?.searchableTextFields ||
    configuration.features.search?.searchBar?.searchableAndSelectableTextFields;

  const categoryTypes =
    configuration.features.search?.tagSearchDropdown?.categoryTypes;

  const tagCategoryMenus = useMemo(() => {
    if (!categoryTypes || !tagCategoryData) {
      return tagCategoryData;
    }

    const allowedTypes = new Set(categoryTypes);
    return tagCategoryData.filter((category) =>
      allowedTypes.has(category.category),
    );
  }, [tagCategoryData, categoryTypes]);

  const isSearchReset = isDefaultSearch(
    searchBarTerms,
    selectedTags,
    configuration.features.search,
  );
  const resetSearch = () => {
    setSearchBarTerms([]);
    setSelectedTags(getDefaultSelectedTags(configuration.features.search));
  };

  const showAll = () => {
    setSearchBarTerms([]);
    setSelectedTags({});
    setSelectedAccessLevels([...enabledAccessLevels]);
    setAdvancedSearchTerms({ operation: SearchCombination.and, filters: {} });
    // the advanced search panel holds its own selections: mount a new one
    setAdvancedSearchKey((key) => key + 1);
  };

  return (
    <DiscoveryProvider
      discoveryConfig={configuration}
      selectedTags={selectedTags}
      setSelectedTags={setSelectedTags}
      selectedAccessLevels={selectedAccessLevels}
      setSelectedAccessLevels={setSelectedAccessLevels}
      enabledAccessLevels={enabledAccessLevels}
    >
      <div className="p-4 w-full bg-base-lightest">
        <StudyProvider>
          <div className="w-full">
            {configuration.features.pageTitle.enabled ? (
              <Text size="xl">{configuration.features.pageTitle.text}</Text>
            ) : null}
            {configuration.features.chartsSection?.enabled && (
              <CollapsableCharts
                config={configuration.features.chartsSection}
                data={chartData}
                isSuccess={dataRequestStatus.isSuccess}
              />
            )}
            <div className="flex items-start p-2 mb-4 bg-base-max rounded-md">
              {indexSelector}
              <SummaryStatisticPanel summaries={summaryStatistics} />
              {enableSearchBar && (
                <div className="w-3/4 flex flex-col ml-2">
                  <Grid
                    gap="sm"
                    justify="space-between"
                    align="flex-start"
                    classNames={{ root: 'w-full' }}
                  >
                    <Grid.Col span={{ base: 12, sm: 8 }}>
                      <SearchInputWithSuggestions
                        searchBarTerms={searchBarTerms}
                        setSearchBarTerms={setSearchBarTerms}
                        suggestions={suggestions}
                        clearSearch={() => {
                          setSearchBarTerms([]);
                        }}
                        searchChanged={(v) => setSearchBarTerms(v.split(' '))}
                        placeholder={
                          configuration.features.search?.searchBar
                            ?.placeholder ?? 'Search...'
                        }
                        label={
                          configuration.features.search?.searchBar
                            ?.inputSubtitle
                        }
                      />
                    </Grid.Col>
                    {enableSearchableTags && (
                      <Grid.Col span={{ base: 12, sm: 4 }}>
                        <div className="flex flex-wrap items-center gap-y-2 *:shrink-0 lg:justify-end">
                          <Button
                            onClick={resetSearch}
                            variant="outline"
                            leftSection={<IoIosRefresh />}
                            className={
                              isSearchReset ? 'border-gray-400 mr-2' : 'mr-2'
                            }
                            data-disabled={isSearchReset}
                          >
                            Reset
                          </Button>
                          <Button
                            onClick={() =>
                              setIsDropdownTagViewerOpen((prev) => !prev)
                            }
                            disabled={data.length === 0}
                            variant="outline"
                            leftSection={
                              isDropdownTagViewerOpen ? (
                                <IoIosArrowUp />
                              ) : (
                                <IoIosArrowDown />
                              )
                            }
                          >
                            {`${
                              configuration.features.search?.tagSearchDropdown
                                ?.collapsibleButtonText || 'Tag Panel'
                            }`}
                          </Button>
                        </div>
                      </Grid.Col>
                    )}
                    <Grid.Col span={{ base: 12, sm: 8 }}>
                      {enableSearchInputSelectableFields && (
                        <SearchInputSelectableFields
                          searchMode={searchMode}
                          setSearchMode={setSearchMode}
                          searchableTextFields={
                            configuration.features.search?.searchBar
                              ?.searchableTextFields
                          }
                          searchableAndSelectableTextFields={
                            configuration.features.search?.searchBar
                              ?.searchableAndSelectableTextFields
                          }
                          setSelectedFieldsForSearchIndexing={
                            setSelectedFieldsForSearchIndexing
                          }
                        />
                      )}
                      {tagCategoryData && tagCategoryData.length > 0 && (
                        <Collapse
                          expanded={isDropdownTagViewerOpen}
                          className="mt-2"
                        >
                          <DiscoveryDropdownTagViewer
                            tagCategoryData={tagCategoryMenus}
                          />
                        </Collapse>
                      )}
                    </Grid.Col>
                  </Grid>
                </div>
              )}
            </div>
            {configuration.features.aiSearch && (
              <div className="mb-4">
                <div className="flex w-full bg-base-max p-4 rounded-lg">
                  <AiSearch />
                </div>
              </div>
            )}
            <div className="flex flex-row">
              {configuration.features.advSearchFilters?.enabled ? (
                <Button
                  onClick={toggleAdvancedSearch}
                  color="accent"
                  className="shrink-0"
                >
                  Filters
                </Button>
              ) : null}

              {configuration.features.exportFromDiscovery?.enabled ? (
                <ActionBar
                  buttons={configuration.features.exportFromDiscovery.buttons}
                  exportDataFields={
                    configuration.features.exportFromDiscovery.exportDataFields
                  }
                  selectedResources={selectedRecords}
                  uidField={configuration.minimalFieldMapping.uid}
                  itemLoader={itemLoader}
                  itemsLoader={itemsLoader}
                  discoveryConfig={configuration}
                  verifyExternalLogins={
                    configuration.features.exportFromDiscovery
                      .verifyExternalLogins
                  }
                  dataLibraryStoreMode={
                    configuration.features.exportFromDiscovery
                      .dataLibraryStoreMode
                  }
                />
              ) : null}
            </div>
            {configuration.tableConfig.showFilterSummary &&
              dataRequestStatus.isSuccess && (
                <FilterSummary
                  hits={hits}
                  total={total}
                  filters={getActiveFilters(
                    selectedTags,
                    advancedSearchTerms,
                    selectedAccessLevels.length < enabledAccessLevels.size,
                  )}
                  searchTerm={debouncedSearchBarTerms.join(' ').trim()}
                  onShowAll={showAll}
                />
              )}
            <div className="flex justify-start">
              {configuration.features.advSearchFilters?.enabled ? (
                <AdvancedSearchPanel
                  key={advancedSearchKey}
                  advSearchFilters={advancedSearchFilterValues}
                  opened={showAdvancedSearch}
                  setAdvancedSearchFilters={setAdvancedSearchTerms}
                />
              ) : null}
              <div
                className="flex w-full grow-0 bg-base-max border-1 border-base-lighter p-4 rounded-md"
                ref={parentDivRef}
              >
                <DiscoveryTable
                  data={data}
                  hits={hits}
                  studyIdFromWindow={
                    studyIdFromWindow && (isStudyTab || !itemLoader)
                      ? studyIdFromWindow
                      : undefined
                  }
                  dataRequestStatus={dataRequestStatus}
                  setPagination={setPagination}
                  setSorting={setSorting}
                  setSelection={setSelections}
                  pagination={pagination}
                  sorting={sorting}
                  searchTerm={debouncedSearchBarTerms.join(' ')}
                  selectedFieldsForSearchIndexing={
                    selectedFieldsForSearchIndexing
                  }
                  discoveryConfig={configuration}
                />
              </div>
            </div>
          </div>
        </StudyProvider>
      </div>
    </DiscoveryProvider>
  );
};

export default DiscoveryIndexPanel;
