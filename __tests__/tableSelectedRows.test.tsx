import { fireEvent, render } from '@testing-library/react';
import { useState } from 'react';
import { ReqoreLayoutContent, ReqoreTable, ReqoreUIProvider } from '../src';

const ROWS = [
  { _selectId: 'a', name: 'Order intake' },
  { _selectId: 'b', name: 'Customer welcome' },
  { _selectId: 'c', name: 'Stock check' },
];

const renderTable = (props: Partial<React.ComponentProps<typeof ReqoreTable>> = {}) =>
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreTable
          columns={[{ dataId: 'name', header: { label: 'Name' } }]}
          data={ROWS}
          selectable
          selected={['a', 'c']}
          height={300}
          {...props}
        />
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

/* A selected row is marked as a whole in the selection colour, which the table hands its rows
   as CSS variables; the look itself is drawn by the wrapper's rules (the Collections/Table ›
   Selected Rows story checks the pixels). */
test('a selected row is marked, and the table carries the selection colour and its tick', () => {
  const { container } = renderTable({ selectionColor: '#4d8dff' });
  const rows = Array.from(container.querySelectorAll('.reqore-table-body .reqore-table-row'));
  expect(rows.map((row) => row.hasAttribute('data-reqore-table-row-selected'))).toEqual([
    true,
    false,
    true,
  ]);
  const wrapper = container.querySelector<HTMLElement>('.reqore-table-wrapper')!;
  expect(wrapper.style.getPropertyValue('--reqore-table-selection')).toBe('#4d8dff');
  expect(wrapper.style.getPropertyValue('--reqore-table-selection-tick')).not.toBe('');
});

test('without a selection colour the table marks selection in its theme’s info intent', () => {
  const { container } = renderTable();
  const wrapper = container.querySelector<HTMLElement>('.reqore-table-wrapper')!;
  expect(wrapper.style.getPropertyValue('--reqore-table-selection')).toMatch(/^#/);
});

test('a selected row’s cells are not tinted in an intent', () => {
  const { container } = renderTable({ selectedRowIntent: 'muted', selectionColor: '#4d8dff' });
  const [selected, unselected] = Array.from(
    container.querySelectorAll<HTMLElement>('.reqore-table-body .reqore-table-row')
  );
  const nameCell = (row: HTMLElement) =>
    row.querySelector<HTMLElement>("[data-reqore-table-column-id='name']")!;
  expect(getComputedStyle(nameCell(selected)).color).toBe(
    getComputedStyle(nameCell(unselected)).color
  );
});

test('a row ticked after the table drew is marked too', () => {
  const { container } = renderTable({ selected: undefined });
  const rows = () =>
    Array.from(container.querySelectorAll<HTMLElement>('.reqore-table-body .reqore-table-row'));
  expect(rows().some((row) => row.hasAttribute('data-reqore-table-row-selected'))).toBe(false);
  const tick = rows()[0].querySelector<HTMLElement>(
    "[data-reqore-table-column-id='selectbox'] button"
  )!;
  fireEvent.click(tick);
  expect(rows().map((row) => row.hasAttribute('data-reqore-table-row-selected'))).toEqual([
    true,
    false,
    false,
  ]);
});

test('a row ticked in a table whose selection the page keeps is marked too', () => {
  const Controlled = () => {
    const [selected, setSelected] = useState<(string | number)[]>([]);
    return (
      <ReqoreUIProvider>
        <ReqoreLayoutContent>
          <ReqoreTable
            columns={[{ dataId: 'name', header: { label: 'Name' } }]}
            data={ROWS}
            selectable
            selected={selected}
            onSelectedChange={(next) => setSelected(next ?? [])}
            height={300}
          />
        </ReqoreLayoutContent>
      </ReqoreUIProvider>
    );
  };
  const { container } = render(<Controlled />);
  const rows = () =>
    Array.from(container.querySelectorAll<HTMLElement>('.reqore-table-body .reqore-table-row'));
  fireEvent.click(
    rows()[1].querySelector<HTMLElement>("[data-reqore-table-column-id='selectbox'] button")!
  );
  expect(rows().map((row) => row.hasAttribute('data-reqore-table-row-selected'))).toEqual([
    false,
    true,
    false,
  ]);
});
