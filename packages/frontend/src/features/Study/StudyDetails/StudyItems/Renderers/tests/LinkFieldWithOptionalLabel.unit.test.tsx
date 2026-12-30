import { render } from '../../../../../../utils/testing';
import LabeledMultipleLinkField from '../LabeledMultipleLinkField';

const sizeOf = (element: HTMLElement) =>
  element.style.getPropertyValue('--text-fz');

describe('a list of links with a title', () => {
  it.each([
    ['link', 'https://doi.org/10.1000/1'],
    ['unsupported scheme, shown as text', 'javascript:void(0)'],
  ])('has the size of the other field values (%s)', (_name, link) => {
    const { getByText } = render(
      <>
        {LabeledMultipleLinkField([{ link, title: 'With title' }])}
        {LabeledMultipleLinkField(['https://doi.org/10.1000/2'])}
      </>,
    );
    const size = sizeOf(getByText('With title'));
    expect(size).toContain('font-size-sm');
    expect(size).toBe(sizeOf(getByText('https://doi.org/10.1000/2')));
  });
});
