import { render } from '@testing-library/react';
import { ReqoreLayoutContent, ReqoreTable, ReqoreUIProvider } from '../src';

/**
 * A row divider separates two rows. Under the last row it doubled the edge of a bordered table
 * (or of the panel the table sits in), so the last row draws none.
 */
const rowsOf = (count: number) =>
  Array.from({ length: count }, (_, id) => ({ id, name: `Row ${id}` }));

const cellBorders = () =>
  Array.from(document.querySelectorAll('.reqore-table-row')).map((row) =>
    Array.from(row.querySelectorAll<HTMLElement>('.reqore-table-cell')).map(
      (cell) => getComputedStyle(cell).borderBottomStyle
    )
  );

const renderTable = (count: number) =>
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreTable
          columns={[
            { dataId: 'id', header: { label: 'ID' }, width: 80 },
            { dataId: 'name', header: { label: 'Name' }, width: 200 },
          ]}
          data={rowsOf(count)}
          virtualized={false}
        />
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

describe('the table’s row dividers', () => {
  it('divides every row from the next and draws none under the last', () => {
    renderTable(3);
    const borders = cellBorders();
    expect(borders).toHaveLength(3);
    expect(borders[0].every((style) => style === 'solid')).toBe(true);
    expect(borders[1].every((style) => style === 'solid')).toBe(true);
    expect(borders[2].every((style) => style !== 'solid')).toBe(true);
  });

  it('draws no divider under a table’s only row', () => {
    renderTable(1);
    expect(cellBorders()[0].every((style) => style !== 'solid')).toBe(true);
  });
});
