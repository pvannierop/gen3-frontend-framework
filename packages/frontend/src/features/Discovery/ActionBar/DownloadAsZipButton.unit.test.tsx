import { render } from '../../../utils/testing';
import DownloadAllAsZipButton from './DownloadAsZipButton';

jest.mock('../../../lib/session/session', () => ({
  useIsAuthenticated: () => ({ isAuthenticated: true }),
}));

// renders the name of the zip that the job is asked for
jest.mock('../../Sower/actions/SubmitSowerJobButton', () => ({
  __esModule: true,
  default: ({
    actions,
  }: {
    actions: { jobAction: { parameters: { zipFilename: string } } };
  }) => <div data-testid="zip">{actions.jobAction.parameters.zipFilename}</div>,
}));

const study = (guid: string) => ({ guid, files: [{ object_id: 'dg.1/a' }] });

const zipName = (guids: string[], filenameSection?: string) =>
  render(
    <DownloadAllAsZipButton
      buttonConfig={{ type: 'zip' }}
      selectedResources={guids.map(study)}
      exportDataFields={{
        dataObjectField: 'files',
        datasetIdField: 'guid',
        dataObjectIdField: 'object_id',
      }}
      filenameSection={filenameSection}
    />,
  ).getByTestId('zip').textContent;

describe('DownloadAllAsZipButton, name of the zip', () => {
  beforeEach(() => {
    jest
      .spyOn(Date, 'now')
      .mockReturnValue(new Date('2026-12-29T12:00:00Z').getTime());
  });
  afterEach(() => jest.restoreAllMocks());

  it('has the section between the study and the date', () => {
    expect(zipName(['STUDY_1'], 'clinical-data')).toBe(
      'localhost-STUDY_1-clinical-data-2026-12-29.zip',
    );
  });

  it('has no section by default', () => {
    expect(zipName(['STUDY_1'])).toBe('localhost-STUDY_1-2026-12-29.zip');
  });

  it('has no study and no section for more than one study', () => {
    expect(zipName(['STUDY_1', 'STUDY_2'], 'clinical-data')).toBe(
      'localhost-2026-12-29.zip',
    );
  });
});
