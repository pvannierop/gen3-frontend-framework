import {
  getDefaultSelectedTags,
  getDefaultTagPanelOpen,
  isDefaultSearch,
} from './tagSearchDefaults';

describe('tag search defaults', () => {
  it('selects no tags and keeps the panel closed without configuration', () => {
    expect(getDefaultSelectedTags(undefined)).toEqual({});
    expect(
      getDefaultSelectedTags({ tagSearchDropdown: { enabled: true } }),
    ).toEqual({});
    expect(getDefaultTagPanelOpen(undefined)).toBe(false);
    expect(
      getDefaultTagPanelOpen({ tagSearchDropdown: { enabled: true } }),
    ).toBe(false);
  });

  it('selects the configured tags and opens the panel', () => {
    const search = {
      tagSearchDropdown: {
        enabled: true,
        defaultOpen: true,
        defaultSelectedTags: ['Latest', 'Public'],
      },
    };
    expect(getDefaultSelectedTags(search)).toEqual({
      Latest: true,
      Public: true,
    });
    expect(getDefaultTagPanelOpen(search)).toBe(true);
  });
});

describe('isDefaultSearch', () => {
  const search = {
    tagSearchDropdown: { enabled: true, defaultSelectedTags: ['Latest'] },
  };

  it('is true with an empty search box and the default tags', () => {
    expect(isDefaultSearch([], { Latest: true }, search)).toBe(true);
    expect(isDefaultSearch([''], { Latest: true }, search)).toBe(true);
    expect(isDefaultSearch([], {})).toBe(true);
  });

  it('is false with a search', () => {
    expect(isDefaultSearch(['lung'], { Latest: true }, search)).toBe(false);
  });

  it('is false when a tag was removed, added or replaced', () => {
    expect(isDefaultSearch([], {}, search)).toBe(false);
    expect(isDefaultSearch([], { Latest: false }, search)).toBe(false);
    expect(isDefaultSearch([], { Latest: true, Public: true }, search)).toBe(
      false,
    );
    expect(isDefaultSearch([], { Public: true }, search)).toBe(false);
    expect(isDefaultSearch([], { Public: true })).toBe(false);
  });
});
