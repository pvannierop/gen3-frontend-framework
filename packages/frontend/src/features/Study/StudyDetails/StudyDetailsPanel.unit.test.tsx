import { fireEvent, render } from '../../../utils/testing';
import type { JSONObject } from '@gen3/core';
import StudyDetailsPanel from './StudyDetailsPanel';
import type { StudyDetailView } from '../types';

// the download list (and the session code it imports) is not used here
jest.mock('./StudyItems/Renderers/DataDownloadListField', () => ({
  __esModule: true,
  default: () => null,
}));

const EMPTY_TEXT = 'Not available for this data set.';

const field = (name: string) => ({
  name,
  field: name,
  label: name,
  contentType: 'string',
  includeIfNotAvailable: false,
});

const config: StudyDetailView = {
  tabs: [
    {
      tabName: 'Summary',
      groups: [{ header: 'Group A', fields: [field('a')] }],
    },
    {
      tabName: 'Files',
      groups: [
        { header: 'Group B', fields: [field('b')] },
        { header: 'Group C', fields: [field('c')] },
      ],
    },
  ],
};

const openFilesTab = (data: JSONObject, emptyTabText?: string) => {
  const result = render(
    <StudyDetailsPanel data={data} studyConfig={{ ...config, emptyTabText }} />,
  );
  fireEvent.click(result.getByRole('tab', { name: 'Files' }));
  return result;
};

describe('StudyDetailsPanel, emptyTabText', () => {
  it('is not shown on a filled tab', () => {
    const { getByText, queryByText } = openFilesTab(
      { a: 'value a', b: 'value b', c: 'value c' },
      EMPTY_TEXT,
    );
    expect(getByText('Group B')).toBeInTheDocument();
    expect(getByText('Group C')).toBeInTheDocument();
    expect(queryByText(EMPTY_TEXT)).not.toBeInTheDocument();
  });

  it('is not shown on a partly filled tab', () => {
    const { getByText, queryByText } = openFilesTab(
      { a: 'value a', c: 'value c' },
      EMPTY_TEXT,
    );
    expect(queryByText('Group B')).not.toBeInTheDocument();
    expect(getByText('Group C')).toBeInTheDocument();
    expect(queryByText(EMPTY_TEXT)).not.toBeInTheDocument();
  });

  it.each([
    ['missing', {}],
    ['null', { b: null, c: null }],
    ['empty', { b: '', c: [] }],
  ])('is shown once, on the tab whose fields are %s', (_name, values) => {
    const { getAllByText, queryByText } = openFilesTab(
      { a: 'value a', ...values } as JSONObject,
      EMPTY_TEXT,
    );
    expect(getAllByText(EMPTY_TEXT)).toHaveLength(1);
    expect(queryByText('Group B')).not.toBeInTheDocument();
  });

  it('without the setting an empty tab stays empty', () => {
    const { getAllByRole, queryByText } = openFilesTab({ a: 'value a' });
    expect(getAllByRole('tab')).toHaveLength(2);
    expect(queryByText(EMPTY_TEXT)).not.toBeInTheDocument();
    expect(queryByText('Group B')).not.toBeInTheDocument();
  });
});
