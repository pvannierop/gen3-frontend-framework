import type { JSONObject } from '@gen3/core';
import type { DiscoveryIndexConfig } from '../../types';
import filterByTags from './filterByTags';

const study = (id: string, ...tags: string[]) =>
  ({ id, tags: tags.map((name) => ({ name, category: 'any' })) }) as JSONObject;
const STUDIES = [
  study('new', 'Latest', 'Public'),
  study('old', 'Legacy'),
  study('special', 'Featured'),
  study('untagged'),
];
const config = (alsoMatches?: Record<string, string[]>) =>
  ({
    minimalFieldMapping: { tagsListField: 'tags' },
    features: { search: { tagSearchDropdown: { alsoMatches } } },
  }) as unknown as DiscoveryIndexConfig;
const shown = (
  selected: Record<string, boolean>,
  alsoMatches?: Record<string, string[]>,
) => filterByTags(STUDIES, selected, config(alsoMatches)).map(({ id }) => id);

describe('filterByTags', () => {
  const FEATURED = { Latest: ['Featured'] };

  it('shows the studies with a selected tag', () => {
    expect(shown({ Latest: true })).toEqual(['new']);
    expect(shown({ Latest: true, Legacy: true })).toEqual(['new', 'old']);
  });

  it('also shows the studies with a tag that a selected tag matches too', () => {
    expect(shown({ Latest: true }, FEATURED)).toEqual(['new', 'special']);
  });

  it('leaves them out when that tag is not selected', () => {
    expect(shown({ Legacy: true }, FEATURED)).toEqual(['old']);
    expect(shown({ Latest: false, Legacy: true }, FEATURED)).toEqual(['old']);
  });

  it('shows every study without a selected tag', () => {
    expect(shown({}, FEATURED)).toHaveLength(4);
    expect(shown({ Latest: false }, FEATURED)).toHaveLength(4);
  });
});
