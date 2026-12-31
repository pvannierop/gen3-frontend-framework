## Discovery Page Configuration Guide

This guide outlines how to configure an application's Discovery Page, focusing on browsing and searching metadata. You can tailor the Discovery Page through JSON configuration files to enhance user interaction and data discovery.

### 1. Overview of Configuration Structure

The configuration for the Discovery Page is divided into several sections:
- `tableConfig`: Settings related to the display of tabular data.
- `features`: Customizable features for search, filters, and other functionalities.
- `aggregations`: Definitions for data aggregation displayed on the page.
- `studies`: Array for specifying which studies to display (usually dynamically loaded).
- `studyColumns`: Specifications for columns in the studies table.
- `studyPreviewField`: Configuration for previewing study details.
- `detailView`: Detailed view settings for individual studies.
- `tagsDisplayName`: Name for the tag categories displayed.
- `tagColumnWidth`: Width settings for the tag columns.
- `minimalFieldMapping`: Essential field mappings required by the page.
- `tags`: Definitions for the categorization and display of tags.
  - `tagCategories`: Definitions for the categorization and display of tags.
  - `showUnknownTags`: Defaults to False

### 2. Detailed Configuration Sections

#### a. Table Configuration (`tableConfig`)

- **growWithPage**: `true` shows all the rows of the table page at full height, so that the browser page scrolls. By default
  the rows scroll in their own box, under a fixed header.
- **selectableRows**: Boolean to enable selection of rows in tables.
- **showFilterSummary**: `true` shows a line above the table when the search or filters hide studies, e.g. "Showing 3 of
  23 data sets · Filter: Latest", with a "Show all" button. Default `false`.
- **expandableRows**: Boolean to allow rows to be expandable for more details.
- **sortOrderField**: Name of the metadata field that sets the order of the rows, `sort_order` by default. The
  field holds a natural number; the lowest number is the top row, and studies without one come last. Use dots
  for a nested field, e.g. `study_metadata.rank`. The field does not need a column.

```json
"tableConfig": {
  "selectableRows": true,
  "expandableRows": true,
  "sortOrderField": "sort_order"
}
```

#### b. Features (`features`)

Configurable features to enhance the user interface and functionality:

##### Advanced Search Filters

- **enabled**: Toggle the visibility and functionality of advanced search filters.
- **field**: Specifies the internal field to be used for advanced filtering.
- **displayName**: The label shown for the filters in the UI.
- **filters**: An array of filter keys that dictate the available filters.
-

```json
"advSearchFilters": {
  "enabled": true,
  "field": "advSearchFilters",
  "displayName": "Filters",
  "filters": [
    {
      "key": "Study Type"
    },
    {
      "key": "Data Type"
    }
    // More filters...
  ]
}
```

##### AI Search

- **aiSearch**: Enables AI-powered search capabilities.

##### Tags and Export Options

- **tagsColumn**: Controls the display of tags directly within the table.
- **tagsInDescription**: Whether to include tags in descriptions.
- **exportToWorkspace**: Configuration related to exporting data to a workspace.
  - **maxDownloadAllSize** (optional): maximum total size, in bytes, of the files that _Download All Files_ of a
    `dataDownloadList` offers as one zip, e.g. `250000000`. For a larger list a text with this limit replaces the
    button. The sizes come from each file's `file_size`; a list with a file without a size keeps the button. Default:
    no maximum.

##### Page Title and Search

- **pageTitle**: Toggle to display the page title.
- **search**: Detailed configurations for search functionalities, including a search bar and tag dropdown.
  - **tagSearchDropdown**: the tag filter panel, with `enabled`, `collapsibleButtonText`, `categoryTypes` (the
    categories that get a menu, with the tags of the studies that `authorization` lets the user see), `defaultOpen`
    (open the panel when the page opens) and `defaultSelectedTags`
    (names of the tags selected when the page opens, and by Reset). For example, to show only current
    releases until the user clears the filter:

    ```json
    "tagSearchDropdown": {
      "enabled": true,
      "defaultOpen": true,
      "defaultSelectedTags": ["Latest"],
      "categoryTypes": ["release"]
    }
    ```

    `alsoMatches` lists, per tag name, other tags whose studies the filter on that tag shows too. With
    `"alsoMatches": { "Latest": ["Featured"] }` the filter `Latest` includes the studies tagged `Featured`. To keep
    such a tag off the page, give it a category with `"display": false` in `tags.tagCategories`.

##### Item Loader

- **itemLoader**: Name of the loader that gets one study by its id, for the details panel. Without it, the details come
  from the list of studies. The built-in loaders are `MDSAllLocal` (metadata service), `AggMDSAllLocal` (aggregate
  metadata service) and `MDSAndAggMDS` (both, merged).

A link to one study is `/Discovery/<study id>`. With an `itemLoader`, the link opens the study whatever the filters and
search of the page. On a page with [multiple tabs](#multiple-tabs), set it on every tab: the link opens the tab whose
`guidType` is the `_guid_type` of the study's record. With `authorization` enabled, a link to a study whose access level is not in
`supportedValues` gives a message instead.
Closing the study takes its id out of the address.

```json
"features": {
  "itemLoader": "MDSAllLocal"
}
```

##### Authorization

- **authorization**: Configurations related to data access and permissions.

Example of advanced search filters configuration:

## Multiple Tabs

The Discovery page can be configured to display multiple tabs, each with its own set of filters and aggregations. This
allows users to explore different aspects of the data in a more organized manner. To enable this, a configuration for
each tab is placed in an array:

```json
{
  "metadataConfig": [
    {
      "guidType": "discovery_metadata",
      "pageTitle": {
        "enabled": false,
        "text": "Study Discovery"
      },
      ...
      rest
      of
      configuration
    },
    {
      "guidType": "indexed_files_metadata",
      "pageTitle": {
        "enabled": false,
        "text": "Files"
      },
      ...
      rest
      of
      configuration
    }
  ]
}
```

In this case, the "pageTitle" member is the tab label. As shown in the image below:
![Tabs](images/Discovery/Discovery_tabs_default.png)

### Tab Styles

To set tab styles, add a   "tabType": "pills",
![Tabs](images/Discovery/Discovery_tabs_pills.png)

or 'tabType': 'outline'
![Tabs](images/Discovery/Discovery_tabs_outline.png)

### Organizing data for tabs

The preferred method to serve different metadata by tab is to create different `guidType` types and load data
accordingly. This way, each tab has a separate `guidType` and loads only its data from the metadata service.

### Authorization to Tabs

Optionally, you can add authorization to the tabs by adding an "authz" member as:

```json
{
  "metadataConfig": [
    {
      "guidType": "discovery_metadata",
      "authz": [
        "/see_studies"
      ]
    },
    ...
    rest
    of
    configuration
  ]
}
```

If a user is not authorized to see the tab, it will not be shown. The resource uses the aborist rules
engine to determine authorization, so a user authorized to access a parent resource path will be allowed to see the tab.

## Message for a study that cannot be loaded (`studyNotLoadedMessage`)

The text shown when the study of a link or a row does not exist or the user has no access to it. Set it next to
`metadataConfig` for all tabs, or in a tab to override it there. Optional; the default text says "study".

```json
{
  "studyNotLoadedMessage": "Unable to load the details for this data set.",
  "metadataConfig": []
}
```

## Aggregations (`aggregations`)

- Defines how data should be aggregated on the page, such as count of studies.
- **name**: The label under the value.
- **nameSingular**: The label when the value is 1, e.g. "Study". Optional, `name` by default.

```json
"aggregations": [
  {
    "name": "Studies",
    "nameSingular": "Study",
    "field": "_hdp_uid",
    "type": "count"
  }
]
```

#### d. Study Columns (`studyColumns`)

- Configurations for each column in the studies table, including name, field, and display settings.

```json
"studyColumns": [
  {
    "name": "Project Title",
    "field": "study_metadata.minimal_info.study_name",
    // Additional settings.svg...
  }
  // More columns...
]
```

#### e. Detail View (`detailView`)

- **headerField**: Field used for the header in the detail view.
- **tabs**: Array of tab configurations, each containing groupings of fields and information.
- **emptyTabText** (optional): text shown on a tab when none of its groups has content for the record, e.g.
  `"Not available for this data set."`. Default: the tab is empty.
- **labelTransform** (optional): case of the field labels, `"uppercase"` (default) or `"none"` for labels as they are
  written in the configuration.
- A group with **collapsible**: `true` folds and unfolds its fields when its header is clicked; with
  **defaultCollapsed**: `true` it starts folded.
- How a field is shown depends on its `contentType`; see
  [Detail View Content Types](#detail-view-content-types).

```json
{
  "header": "Legacy releases",
  "collapsible": true,
  "defaultCollapsed": true,
  "fields": [
    { "name": "Legacy files", "field": "legacy_files", "contentType": "dataDownloadList" }
  ]
}
```

```json
"detailView": {
  "headerField": "study_metadata.minimal_info.study_name",
  "tabs": [
    {
      "tabName": "Summary",
      "groups": [
        {
          "header": "Study Description Summary",
          "fields": [
            {
              "type": "block",
              "sourceField": "study_metadata.minimal_info.study_description"
            }
          ]
        }
        // More groups and fields...
      ]
    }
    // More tabs...
  ]
}
```

## Detail View Content Types

The `contentType` of a field in `detailView` (and in `simpleDetailsView`, also used by the
Explorer's row details) decides how its value is shown:

- `string`, `text`: the label and the value as text.
- `number`: the label and the value as a number.
- `link`, `linkList`: the label and one or more links.
- `textList`: the label and a list of texts.
- `paragraphs`: the label and the value as text, keeping its line breaks.
- `block`: the value without a label; arrays and objects as nested lists.
- `tags`: the record's tags.
- `accessDescriptor`: whether the user has access to the record.
- `dataDownloadList`: the record's files, with download buttons, see below.
- `table`: the value as a table, see below.

Some types have an alternative renderer, chosen with the field's `renderer`: `string` has
`yearOfBirthRestricted`, `linkList` has `linkWithTitle`.

### File list (`dataDownloadList`)

- `params.showFileSize` (default `false`): show each file's size, from its `file_size` in bytes.
- `params.compact` (default `false`): tighter rows, with an icon instead of the _Download File_
  button.
- `params.zipFilenameSection` (default: none): text added to the name of the list's _Download All Files_ zip, between
  the study's ID and the date, e.g. `"clinical-data"`.

```json
{
  "name": "Files",
  "field": "__manifest",
  "contentType": "dataDownloadList",
  "params": { "showFileSize": true, "compact": true }
}
```

### Table (`table`)

- An array of objects is one row per object. `params.columns` sets the columns, each with
  `field` (JSONPath in a row), `label` and `type` (`string` (default), `number` or `link`).
  Without `columns`, the columns are the keys of the first row.
- An object is one key/value row per entry; `params.keyLabel` and `params.valueLabel` name the
  two headers. The metadata service does not keep the key order of an object; use an array for
  a fixed order.
- Any other value, or no rows, shows nothing. With a `label`, the label is shown above the table.

```json
{
  "name": "Participating sites",
  "field": "participating_sites",
  "contentType": "table",
  "includeLabel": false,
  "params": {
    "columns": [
      { "field": "site", "label": "Site" },
      { "field": "investigator", "label": "Investigator" },
      { "field": "patients", "label": "Patients", "type": "number" },
      { "field": "url", "label": "Website", "type": "link" }
    ]
  }
}
```
