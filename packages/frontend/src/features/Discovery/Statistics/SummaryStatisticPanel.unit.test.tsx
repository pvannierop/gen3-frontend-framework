import { MantineProvider } from '@mantine/core';
import { render, screen } from '@testing-library/react';
import SummaryStatisticPanel from './SummaryStatisticPanel';

const renderPanel = (value: string | number, nameSingular?: string) =>
  render(
    <MantineProvider>
      <SummaryStatisticPanel
        summaries={[
          {
            name: 'Data sets',
            nameSingular,
            field: 'id',
            type: 'count',
            value,
          },
        ]}
      />
    </MantineProvider>,
  );

describe('SummaryStatisticPanel', () => {
  it.each([
    ['1', 'Data set'],
    [1, 'Data set'],
    ['0', 'Data sets'],
    ['11', 'Data sets'],
    ['1,001', 'Data sets'],
  ])('labels the value %s with "%s"', (value, label) => {
    renderPanel(value, 'Data set');
    expect(screen.getByText(label)).toBeInTheDocument();
  });

  it('keeps the name without a singular', () => {
    renderPanel('1');
    expect(screen.getByText('Data sets')).toBeInTheDocument();
  });
});
