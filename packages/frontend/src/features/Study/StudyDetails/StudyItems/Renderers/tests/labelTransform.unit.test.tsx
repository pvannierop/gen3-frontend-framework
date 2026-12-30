import { render } from '../../../../../../utils/testing';
import type { JSONObject } from '@gen3/core';
import StudyDetailsPanel from '../../../StudyDetailsPanel';
import { createFieldRendererElement } from '../../StudyItems';
import type { StudyDetailView } from '../../../../types';

// the download list (and the session code it imports) is not used here
jest.mock('../DataDownloadListField', () => ({
  __esModule: true,
  default: () => null,
}));

const data: JSONObject = {
  release: '21.5',
  doi: 'https://doi.org/10.1000/1',
  description: 'A study',
  centers: ['A', 'B'],
  patients: 12,
  sites: [{ site: 'A' }],
};

const fields = [
  ['release', 'string', 'Release version'],
  ['doi', 'link', 'Dataset link'],
  ['description', 'paragraphs', 'Study description'],
  ['centers', 'textList', 'Contributing centers'],
  ['patients', 'number', 'Number of patients'],
  ['sites', 'table', 'Participating sites'],
].map(([field, contentType, label]) => ({
  name: field,
  field,
  contentType,
  label,
}));

const labels = fields.map(({ label }) => label);

const renderPanel = (labelTransform?: StudyDetailView['labelTransform']) =>
  render(
    <StudyDetailsPanel
      data={data}
      studyConfig={{
        labelTransform,
        tabs: [{ tabName: 'Summary', groups: [{ header: 'Group', fields }] }],
      }}
    />,
  );

describe('detailView.labelTransform', () => {
  it.each(labels)('"%s" is in capitals by default', (label) => {
    const { getByText } = renderPanel();
    expect(getByText(label)).toHaveStyle({ textTransform: 'uppercase' });
  });

  it.each(labels)('"%s" keeps its case with "none"', (label) => {
    const { getByText } = renderPanel('none');
    expect(getByText(label)).toHaveStyle({ textTransform: 'none' });
  });

  it('labels outside a detail view are in capitals', () => {
    const { getByText } = render(
      <>{createFieldRendererElement(fields[0], data)}</>,
    );
    expect(getByText('Release version')).toHaveStyle({
      textTransform: 'uppercase',
    });
  });
});
