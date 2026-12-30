import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fn } from 'storybook/test';

import FilterSummary from './FilterSummary';

const meta = {
  component: FilterSummary,
  args: { hits: 3, total: 23, filters: [], searchTerm: '', onShowAll: fn() },
} satisfies Meta<typeof FilterSummary>;

export default meta;

type Story = StoryObj<typeof meta>;

export const OneFilter: Story = {
  args: { filters: ['Latest'] },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Show all' }));
    await expect(args.onShowAll).toHaveBeenCalled();
  },
};

export const FiltersAndSearch: Story = {
  args: { filters: ['Latest', 'Public'], searchTerm: 'lung' },
};
