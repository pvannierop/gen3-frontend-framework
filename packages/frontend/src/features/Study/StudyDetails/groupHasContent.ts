import type { JSONObject } from '@gen3/core';
import { JSONPath } from 'jsonpath-plus';
import type { StudyTabGroup } from '../types';

/**
 * True when at least one field of the group has a value in the record. A missing
 * field, null, an empty string and an empty array are no content.
 */
export const groupHasContent = (
  data: JSONObject,
  { fields }: Pick<StudyTabGroup, 'fields'>,
): boolean =>
  fields.some((field) => {
    // TODO: handle ifFieldIsNotAvailable
    if (!field.field) {
      return false;
    }
    const [value] = JSONPath({ json: data, path: field.field }) ?? [];
    return value !== undefined && value !== null && value.length !== 0;
  });
