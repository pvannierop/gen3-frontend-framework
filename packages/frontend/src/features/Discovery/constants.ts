export const METADATA_ITEM_AUTHORIZATION_FIELD = '__accessible';

export enum SearchMode {
  FULL_TEXT = 'fullTextSearch',
  RESTRICTED = 'restrictSearch',
}

export const DEBOUNCE_DELAY_TIME = 250;

/** guidType of the studies of a tab that does not set one */
export const DEFAULT_GUID_TYPE = 'discovery_metadata';

export const STUDY_NOT_LOADED_MESSAGE =
  'Unable to load the details for this study. It may not exist or you may not have access to it.';
