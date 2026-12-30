import { useMemo } from 'react';
import {
  useGetAggMetadataByIdQuery,
  useGetMetadataByIdQuery,
} from '@gen3/core';
import type { DiscoveryIndexConfig } from '../types';
import { getDiscoveryItemDataLoader } from '../DataLoaders/registeredItemDataLoaders';
import { DEFAULT_GUID_TYPE } from '../constants';

interface DiscoveryTab {
  value: string;
  configuration: DiscoveryIndexConfig;
}

interface StudyTab {
  /** value of the tab that opens the study; undefined while it is not known */
  tab?: string;
  /** the study exists, but none of the tabs lists studies of its type */
  hasNoTab: boolean;
}

const NO_TAB: StudyTab = { hasNoTab: false };

const usesItemLoader = ({ configuration }: DiscoveryTab): boolean =>
  !!configuration.features.itemLoader &&
  !!getDiscoveryItemDataLoader(configuration.features.itemLoader);

/**
 * Finds the tab of a study, for a page opened with a study id in its URL: the
 * tab whose guidType is the _guid_type of the study's record. Only the tabs
 * with an itemLoader take part, as only these can open a study by its id.
 *
 * When the record can't be read, or doesn't tell its type, the first of these
 * tabs gets the study, so that its item loader opens it or reports the error.
 */
export const useStudyTab = (
  studyId: string | null,
  tabs: ReadonlyArray<DiscoveryTab>,
): StudyTab => {
  const candidates = useMemo(
    () => (studyId ? tabs.filter(usesItemLoader) : []),
    [studyId, tabs],
  );
  // same query, so same cached record, as the item loader that opens the study
  const onlyAggMDS = candidates.every(
    ({ configuration }) =>
      configuration.features.itemLoader === 'AggMDSAllLocal',
  );
  const needsLookup = candidates.length > 0;
  const mds = useGetMetadataByIdQuery(studyId ?? '', {
    skip: !needsLookup || onlyAggMDS,
  });
  const aggMDS = useGetAggMetadataByIdQuery(studyId ?? '', {
    skip: !needsLookup || !onlyAggMDS,
  });
  const { data: record, isSuccess, isError } = onlyAggMDS ? aggMDS : mds;

  return useMemo(() => {
    if (!needsLookup || (!isSuccess && !isError)) return NO_TAB;
    const guidType = isSuccess ? record?._guid_type : undefined;
    if (!guidType) return { tab: candidates[0].value, hasNoTab: false };
    const tab = candidates.find(
      ({ configuration }) =>
        (configuration.guidType ?? DEFAULT_GUID_TYPE) === guidType,
    )?.value;
    return { tab, hasNoTab: tab === undefined };
  }, [needsLookup, isSuccess, isError, record, candidates]);
};
