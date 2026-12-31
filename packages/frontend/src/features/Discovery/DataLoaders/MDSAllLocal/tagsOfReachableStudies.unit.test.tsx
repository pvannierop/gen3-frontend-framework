import React from 'react';
import { renderHook } from '@testing-library/react';
import type { JSONObject } from '@gen3/core';
import { CoreProvider } from '@gen3/core';
import { AccessLevel } from '../../../../utils/access';
import type { DiscoveryIndexConfig } from '../../types';
import { useLoadAllData } from './DataLoader';

const study = (guid: string, accessType: string, access: AccessLevel) =>
  ({
    guid,
    tags: [{ name: accessType, category: 'access_type' }],
    __accessible: access,
  }) as unknown as JSONObject;

const STUDIES = [
  study('open', 'Public', AccessLevel.ACCESSIBLE),
  study('closed', 'Consortium', AccessLevel.UNACCESSIBLE),
];

const config = (enabled: boolean, showUnaccessible = false) =>
  ({
    features: {
      authorization: {
        enabled,
        supportedValues: {
          accessible: { enabled: true, menuText: '' },
          unaccessible: { enabled: showUnaccessible, menuText: '' },
        },
      },
      search: {},
    },
    aggregations: [],
    tags: { tagCategories: [{ name: 'access_type' }] },
    minimalFieldMapping: { tagsListField: 'tags', uid: 'guid' },
  }) as unknown as DiscoveryIndexConfig;

const load = (discoveryConfig: DiscoveryIndexConfig) => {
  const dataHook = () => ({
    mdsData: STUDIES,
    missingIdCount: 0,
    isUninitialized: false,
    isFetching: false,
    isLoading: false,
    isSuccess: true,
    isError: false,
  });
  const props = {
    pagination: { offset: 0, pageSize: 10 },
    searchTerms: { keyword: { keywords: [] }, selectedTags: {} },
    discoveryConfig,
    selectedAccessLevels: [],
    dataHook,
  };
  const { result } = renderHook(() => useLoadAllData(props as never), {
    wrapper: ({ children }) => <CoreProvider>{children}</CoreProvider>,
  });
  const { tagCategoryData, total } = result.current;
  return { tags: tagCategoryData?.[0].tags, total };
};

describe('the values of the tag filter', () => {
  it('leaves out the tags of studies that stay hidden for the user', () => {
    expect(load(config(true))).toEqual({ tags: ['Public'], total: 1 });
  });

  it('has the tags of studies without access when the page shows those', () => {
    const { tags, total } = load(config(true, true));
    expect(tags).toEqual(['Consortium', 'Public']);
    expect(total).toBe(2);
  });

  it('has all tags without authorization', () => {
    expect(load(config(false)).tags).toEqual(['Consortium', 'Public']);
  });
});
