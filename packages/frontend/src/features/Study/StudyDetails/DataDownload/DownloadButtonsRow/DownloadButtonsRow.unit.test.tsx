import { fireEvent, render } from '../../../../../utils/testing';
import { downloadJsonFile } from '../Utils/downloadJsonFile';
import type { JSONObject } from '@gen3/core';
import DownloadButtonsRow from './DownloadButtonsRow';

let mockLoggedIn = true;
let mockExportToWorkspace: Record<string, unknown> = {};
jest.mock('@gen3/core', () => ({
  ...jest.requireActual('@gen3/core'),
  useCoreSelector: () => ({ active: mockLoggedIn, idp: 'google' }),
}));

beforeEach(() => {
  mockLoggedIn = true;
  mockExportToWorkspace = { manifestFieldName: 'default_files' };
});

jest.mock('../../../../Discovery/DiscoveryProvider', () => ({
  useDiscoveryContext: () => ({
    discoveryConfig: {
      minimalFieldMapping: { uid: 'guid' },
      features: { authorization: { enabled: false } },
      exportToWorkspace: mockExportToWorkspace,
    },
  }),
}));

jest.mock('../Utils/downloadJsonFile', () => ({
  downloadJsonFile: jest.fn(),
}));
const mockedDownloadJsonFile = downloadJsonFile as jest.Mock;
beforeEach(() => mockedDownloadJsonFile.mockClear());

// renders what Download All Files would zip: its field and the titles of the files under it
jest.mock('../../../../Discovery/ActionBar/DownloadAsZipButton', () => ({
  __esModule: true,
  default: ({
    selectedResources,
    exportDataFields,
    buttonConfig,
  }: {
    selectedResources: Array<Record<string, unknown>>;
    exportDataFields: { dataObjectField: string };
    buttonConfig: { disabled?: boolean; tooltip?: string };
  }) => {
    const files = selectedResources[0][exportDataFields.dataObjectField] as
      Array<{ title: string }> | undefined;
    return (
      <div data-testid="zip" title={buttonConfig.tooltip}>
        {`${exportDataFields.dataObjectField}: ${(files ?? []).map((f) => f.title).join(', ')}${buttonConfig.disabled ? ' (disabled)' : ''}`}
      </div>
    );
  },
}));

const resource: JSONObject = {
  guid: 'study-1',
  default_files: [{ object_id: 'dg.1/a', title: 'default.zip' }],
  latest_files: [{ object_id: 'dg.1/b', title: 'latest.zip' }],
  legacy: { files: [{ object_id: 'dg.1/c', title: 'legacy.zip' }] },
  study_info: { name: 'Study 1' },
};

describe('DownloadButtonsRow, Download All Files', () => {
  it('zips the files of the list field', () => {
    const { getByTestId } = render(
      <DownloadButtonsRow data={resource} dataObjectField="latest_files" />,
    );
    expect(getByTestId('zip')).toHaveTextContent('latest_files: latest.zip');
  });

  it('zips the files at a nested list field', () => {
    const { getByTestId } = render(
      <DownloadButtonsRow data={resource} dataObjectField="legacy.files" />,
    );
    expect(getByTestId('zip')).toHaveTextContent('legacy.files: legacy.zip');
  });

  it('zips the manifestFieldName files without a list field', () => {
    const { getByTestId } = render(<DownloadButtonsRow data={resource} />);
    expect(getByTestId('zip')).toHaveTextContent('default_files: default.zip');
  });

  it('is disabled when the list field has no files', () => {
    const { getByTestId } = render(
      <DownloadButtonsRow data={resource} dataObjectField="no_such_field" />,
    );
    expect(getByTestId('zip')).toHaveTextContent('no_such_field: (disabled)');
  });

  it('enableDownloadAllFiles: false hides it when logged in', () => {
    const { queryByTestId } = render(
      <DownloadButtonsRow
        data={resource}
        dataObjectField="latest_files"
        enableDownloadAllFiles={false}
      />,
    );
    expect(queryByTestId('zip')).not.toBeInTheDocument();
  });

  it('enableDownloadAllFiles: false hides its Login to variant', () => {
    mockLoggedIn = false;
    const { queryByTestId, rerender } = render(
      <DownloadButtonsRow data={resource} dataObjectField="latest_files" />,
    );
    expect(queryByTestId('login-to-download-all-files')).toBeInTheDocument();
    rerender(
      <DownloadButtonsRow
        data={resource}
        dataObjectField="latest_files"
        enableDownloadAllFiles={false}
      />,
    );
    expect(
      queryByTestId('login-to-download-all-files'),
    ).not.toBeInTheDocument();
  });
});

describe('DownloadButtonsRow, maxDownloadAllSize', () => {
  const MAX = 250_000_000;
  const TOO_LARGE = 'download-all-files-too-large';
  const renderSizes = (...sizes: unknown[]) =>
    render(
      <DownloadButtonsRow
        data={
          {
            guid: 'study-1',
            files: sizes.map((file_size, i) => ({
              object_id: `dg.1/${i}`,
              title: `${i}.txt`,
              file_size,
            })),
          } as JSONObject
        }
        dataObjectField="files"
      />,
    );
  beforeEach(() => {
    mockExportToWorkspace = { maxDownloadAllSize: MAX };
  });

  it.each([
    ['below', [MAX - 2, 1]],
    ['at', [MAX - 1, 1]],
    ['at, as text', [String(MAX - 1), '1']],
  ])('keeps the button for a list %s the maximum', (_name, sizes) => {
    const { getByTestId, queryByTestId } = renderSizes(...sizes);
    expect(getByTestId('zip')).toBeInTheDocument();
    expect(queryByTestId(TOO_LARGE)).not.toBeInTheDocument();
  });

  it.each([
    ['numbers', [MAX, 1]],
    ['text', [String(MAX), '1']],
  ])('a text replaces the button above the maximum (%s)', (_name, sizes) => {
    const { getByTestId, queryByTestId } = renderSizes(...sizes);
    expect(queryByTestId('zip')).not.toBeInTheDocument();
    expect(getByTestId(TOO_LARGE)).toHaveTextContent(
      'Download All Files is available up to 250 MB. The files in this section are larger together: download them one by one.',
    );
  });

  it('the text also replaces the login button', () => {
    mockLoggedIn = false;
    const { getByTestId, queryByTestId } = renderSizes(MAX, 1);
    expect(
      queryByTestId('login-to-download-all-files'),
    ).not.toBeInTheDocument();
    expect(getByTestId(TOO_LARGE)).toBeInTheDocument();
  });

  it.each([[undefined], [null], [''], ['unknown'], [-1]])(
    'keeps the button when a file has size %p',
    (size) => {
      const { getByTestId, queryByTestId } = renderSizes(MAX, 1, size);
      expect(getByTestId('zip')).toBeInTheDocument();
      expect(queryByTestId(TOO_LARGE)).not.toBeInTheDocument();
    },
  );

  it('keeps the button without the setting', () => {
    mockExportToWorkspace = {};
    const { getByTestId, queryByTestId } = renderSizes(MAX, MAX);
    expect(getByTestId('zip')).toBeInTheDocument();
    expect(queryByTestId(TOO_LARGE)).not.toBeInTheDocument();
  });

  it('enableDownloadAllFiles: false hides the text too', () => {
    const { queryByTestId } = render(
      <DownloadButtonsRow
        data={{ guid: 'study-1', files: [{ file_size: MAX + 1 }] }}
        dataObjectField="files"
        enableDownloadAllFiles={false}
      />,
    );
    expect(queryByTestId(TOO_LARGE)).not.toBeInTheDocument();
  });

  it.each([
    [100_000_000, '100 MB'],
    [undefined, '250 MB'],
  ])('the tooltip names the limit (%p)', (maxDownloadAllSize, limit) => {
    mockExportToWorkspace = { maxDownloadAllSize };
    const { getByTestId } = renderSizes(1);
    expect(getByTestId('zip')).toHaveAttribute(
      'title',
      `Download all files in this section as one zip file (up to ${limit})`,
    );
  });
});

describe('DownloadButtonsRow, empty row', () => {
  it('is left out when Download All Files is its only button and is disabled', () => {
    const { queryByTestId } = render(
      <DownloadButtonsRow
        data={resource}
        dataObjectField="latest_files"
        enableDownloadAllFiles={false}
      />,
    );
    expect(queryByTestId('download-buttons-row')).not.toBeInTheDocument();
  });

  it('is left out when logged in without a field to zip', () => {
    mockExportToWorkspace = {};
    const { queryByTestId } = render(<DownloadButtonsRow data={resource} />);
    expect(queryByTestId('download-buttons-row')).not.toBeInTheDocument();
  });

  it('stays when another button is shown', () => {
    mockExportToWorkspace = {
      manifestFieldName: 'default_files',
      enableDownloadStudyMetadata: true,
      studyMetadataFieldName: 'study_info',
    };
    const { getByTestId } = render(
      <DownloadButtonsRow
        data={resource}
        dataObjectField="latest_files"
        enableDownloadAllFiles={false}
      />,
    );
    expect(getByTestId('download-buttons-row')).toBeInTheDocument();
    expect(getByTestId('download-study-level-metadata')).toBeInTheDocument();
  });
});

describe('DownloadButtonsRow, Download Manifest', () => {
  beforeEach(() => {
    mockExportToWorkspace = {
      manifestFieldName: 'default_files',
      enableDownloadManifest: true,
    };
  });

  const downloadedManifest = (dataObjectField?: string) => {
    const { getByTestId } = render(
      <DownloadButtonsRow data={resource} dataObjectField={dataObjectField} />,
    );
    fireEvent.click(getByTestId('download-manifest'));
    expect(mockedDownloadJsonFile).toHaveBeenCalledTimes(1);
    return mockedDownloadJsonFile.mock.calls[0][1];
  };

  it('downloads the files of the list field', () => {
    expect(downloadedManifest('latest_files')).toEqual(resource.latest_files);
  });

  it('downloads the files at a nested list field', () => {
    expect(downloadedManifest('legacy.files')).toEqual([
      { object_id: 'dg.1/c', title: 'legacy.zip' },
    ]);
  });

  it('downloads the manifestFieldName files without a list field', () => {
    expect(downloadedManifest()).toEqual(resource.default_files);
  });

  it('is disabled when the list field has no files', () => {
    const { getByTestId } = render(
      <DownloadButtonsRow data={resource} dataObjectField="no_such_field" />,
    );
    expect(getByTestId('download-manifest')).toBeDisabled();
  });
});
