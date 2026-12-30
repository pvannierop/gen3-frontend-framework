import type { SearchConfig, SelectedTags } from './types';

/**
 * The tags selected when the page opens: tagSearchDropdown.defaultSelectedTags, as the
 * { [tag]: true } map that the tag filter uses.
 */
export const getDefaultSelectedTags = (
  search?: SearchConfig,
): { [key: string]: boolean } =>
  Object.fromEntries(
    (search?.tagSearchDropdown?.defaultSelectedTags ?? []).map((tag) => [
      tag,
      true,
    ]),
  );

/** Whether the tag panel is open when the page opens (tagSearchDropdown.defaultOpen). */
export const getDefaultTagPanelOpen = (search?: SearchConfig): boolean =>
  search?.tagSearchDropdown?.defaultOpen ?? false;

/**
 * Whether the search box is empty and the selected tags are the default ones: the state
 * that the Reset button of the tag filter returns to.
 */
export const isDefaultSearch = (
  searchBarTerms: ReadonlyArray<string>,
  selectedTags: SelectedTags,
  search?: SearchConfig,
): boolean => {
  const defaultTags = Object.keys(getDefaultSelectedTags(search));
  const tags = Object.keys(selectedTags).filter((tag) => selectedTags[tag]);
  return (
    searchBarTerms.every((term) => term === '') &&
    tags.length === defaultTags.length &&
    defaultTags.every((tag) => selectedTags[tag])
  );
};
