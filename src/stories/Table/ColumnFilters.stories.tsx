import { StoryObj } from '@storybook/react';
import { useState } from 'react';
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test';
import type { IReqoreTableProps } from '../../components/Table';
import { ReqoreButton, ReqoreControlGroup, ReqoreTable } from '../../index';
import { StoryMeta } from '../utils';

type Story = StoryObj<typeof ReqoreTable>;
const meta: StoryMeta<typeof ReqoreTable> = {
  title: 'Collections/Table/Column searches',
  component: ReqoreTable,
  args: {
    height: 300,
    data: [
      { name: 'Birch', category: 'Tree' },
      { name: 'Sage', category: 'Herb' },
    ],
    columns: [
      { dataId: 'name', header: { label: 'Name' }, filterable: true, hideable: true, filterPlaceholder: 'Find a name' },
      { dataId: 'category', header: { label: 'Category' }, filterable: true, hideable: true, filterPlaceholder: 'Find a category' },
    ],
  },
};
export default meta;

const Controlled = (args: IReqoreTableProps) => {
  const [filters, setFilters] = useState<Record<string, string | number>>({ category: 'Tree' });
  return (
    <ReqoreControlGroup vertical fluid>
      <ReqoreButton onClick={() => setFilters({ category: 'Herb' })}>Show herbs</ReqoreButton>
      <ReqoreTable {...args} columnFilters={filters} onColumnFiltersChange={setFilters} />
    </ReqoreControlGroup>
  );
};

/** The searches the empty table names are on a line of their own, and the button that clears them is under them. */
const expectClearUnderTheSearches = async (canvasElement: HTMLElement) => {
  const clear = await within(canvasElement).findByRole('button', { name: 'Clear filters' });
  const searches = canvasElement.querySelector<HTMLElement>('.reqore-table-empty-searches > :first-child')!;
  await waitFor(() =>
    expect(clear.getBoundingClientRect().top).toBeGreaterThanOrEqual(searches.getBoundingClientRect().bottom - 0.5)
  );
  // as wide as what it says, not the message's width
  expect(clear.getBoundingClientRect().width).toBeLessThan(searches.parentElement!.getBoundingClientRect().width / 2);
};

export const ColumnFilters: Story = {
  parameters: { docs: { description: { story:
    'The caller selects a category. Changing it replaces the previous column search, and the table immediately shows the matching row. Searching both columns for words no row has, the empty table names both searches on one line and offers Clear filters under them.' } } },
  render: (args) => <Controlled {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await canvas.findByText('Birch');
    await userEvent.click(canvas.getByRole('button', { name: 'Show herbs' }));
    await canvas.findByText('Sage');
    await expect(canvas.queryByText('Birch')).toBeNull();
    await userEvent.click(canvas.getByText('Category'));
    const category = await screen.findByPlaceholderText('Find a category');
    await expect(category).toHaveValue('Herb');
    await userEvent.clear(category);
    await userEvent.type(category, 'Tree');
    await expect(category).toHaveValue('Tree');
    await userEvent.keyboard('{Escape}');
    await canvas.findByText('Birch');
    await userEvent.click(canvas.getByText('Name'));
    const name = await screen.findByPlaceholderText('Find a name');
    await userEvent.type(name, 'Sage');
    await userEvent.keyboard('{Escape}');
    await canvas.findByRole('button', { name: 'Clear filters' });
    await expect(canvas.getByText('Category “Tree”')).toBeVisible();
    await expect(canvas.getByText('Name “Sage”')).toBeVisible();
    await expectClearUnderTheSearches(canvasElement);
  },
};

const changed = fn();
export const OnColumnFiltersChange: Story = {
  args: { columnFilters: { category: 'Flower' }, onColumnFiltersChange: changed },
  parameters: { docs: { description: { story:
    'Clearing the column searches reports the proposed empty selection. The table keeps the caller’s selection until the caller supplies the new filters: it still names Category “Flower”, with Clear filters under it.' } } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole('button', { name: 'Clear filters' }));
    await expect(changed).toHaveBeenCalledWith({});
    await expect(canvas.getByText('Category “Flower”')).toBeVisible();
    await expectClearUnderTheSearches(canvasElement);
  },
};

export const ClearFiltersLabel: Story = {
  args: { filter: 'fern', clearFiltersLabel: 'Show every plant' },
  parameters: {
    // interaction-only: the play is the guard; it ends on the plain two-row table, nothing of its own to picture
    qlip: { skip: true },
    docs: { description: { story:
    'The empty table names the search and uses the caller’s label for the clear action. Clearing the search restores the plants.' } } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole('button', { name: 'Show every plant' }));
    await waitFor(() => expect(canvas.getByText('Birch')).toBeVisible());
  },
};
