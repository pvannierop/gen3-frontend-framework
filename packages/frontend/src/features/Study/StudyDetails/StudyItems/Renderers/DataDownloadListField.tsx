import React from 'react';
import { JSONObject, JSONValue } from '@gen3/core';
import { FieldRendererFunction } from '../RendererFactory';
import DataDownloadList from '../../DataDownload/DataDownloadList';

/**
 * Renders the DataDownloadList showing items the user can download
 *
 * @param {JSONValue} resource - JSON object containing the data from which the field's value is extracted.
 * @param {string} _label - unused
 * @param {Record<string, any>} params - params.dataObjectField: JSONPath of the field holding the files
 * (the field's `field`); defaults to features.exportFromDiscovery.exportDataFields.dataObjectField.
 * params.enableDownloadAllFiles: false hides the list's Download All Files button.
 * params.showFileSize: true shows each file's size;
 * params.compact: true gives tighter rows with an icon-only download button.
 * params.zipFilenameSection: section added to the name of its zip.
 * @returns {ReactElement } A React element showing items the user can download
 */
const DataDownloadListField: FieldRendererFunction = (
  resource: JSONValue,
  _label?: string,
  params?: Record<string, any>,
) => {
  return (
    <DataDownloadList
      data={resource as JSONObject}
      dataObjectField={params?.dataObjectField}
      enableDownloadAllFiles={params?.enableDownloadAllFiles !== false}
      showFileSize={params?.showFileSize === true}
      compact={params?.compact === true}
      zipFilenameSection={params?.zipFilenameSection}
    />
  );
};

export default DataDownloadListField;
