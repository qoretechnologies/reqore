// Copyright 2026 Qore Technologies, s.r.o.
import { act, fireEvent, render } from '@testing-library/react';
import { useEffect } from 'react';
import {
  ReqoreCollection,
  ReqoreLayoutContent,
  ReqoreSpan,
  ReqoreTable,
  ReqoreUIProvider,
} from '../src';
import {
  IReqoreTableColumn,
  IReqoreTableExpandedRowContext,
  IReqoreTableProps,
  IReqoreTableRowData,
} from '../src/components/Table';

/**
 * What a table gives a host: a row's `_effect` on its cells' words, its body as `bodyRef`, the row
 * an expanded panel opened from as `rowRef`, and every cell's column as `data-reqore-table-column-id`.
 */
const COLUMNS: IReqoreTableColumn[] = [
  { dataId: 'id', header: { label: 'ID' }, width: 80, pin: 'left' },
  { dataId: 'name', header: { label: 'Name' }, width: 200 },
  {
    dataId: 'remove',
    header: { label: 'Remove' },
    width: 60,
    cell: { actions: () => [{ icon: 'DeleteBinLine', tooltip: 'Remove' }] },
  },
];

const ROWS: IReqoreTableRowData[] = [
  { id: 1, name: 'Orders', _effect: { lineThrough: true, opacity: 0.55 } },
  { id: 2, name: 'Returns' },
  { id: 3, name: 'Refunds', _disabled: true, _effect: { lineThrough: true, opacity: 0.55 } },
];

const renderTable = (props: Partial<IReqoreTableProps> = {}) =>
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreTable columns={COLUMNS} data={ROWS} virtualized={false} {...props} />
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

const rows = () => Array.from(document.querySelectorAll<HTMLElement>('.reqore-table-row'));
const cellOf = (row: HTMLElement, dataId: string) =>
  row.querySelector<HTMLElement>(`.reqore-table-cell[data-reqore-table-column-id='${dataId}']`)!;

describe('a row’s `_effect`', () => {
  it('strikes and dims the words of its cells, and of no other row', () => {
    renderTable();
    const [removed, kept] = rows();

    const name = getComputedStyle(cellOf(removed, 'name'));
    expect(name.textDecoration).toContain('line-through');
    expect(name.opacity).toBe('0.55');

    const other = getComputedStyle(cellOf(kept, 'name'));
    expect(other.textDecoration).not.toContain('line-through');
    expect(other.opacity).toBe('1');
  });

  it('keeps a pinned cell opaque and leaves a cell of actions as it is', () => {
    renderTable();
    const [removed] = rows();

    // the pinned cell is struck, but not see-through: the cells scrolling under it would show
    const pinned = getComputedStyle(cellOf(removed, 'id'));
    expect(pinned.textDecoration).toContain('line-through');
    expect(pinned.opacity).toBe('1');

    // its button is enabled, and an enabled button is never drawn dim
    const actions = getComputedStyle(cellOf(removed, 'remove'));
    expect(actions.textDecoration).not.toContain('line-through');
    expect(actions.opacity).toBe('1');
  });

  it('does not dim a disabled row a second time', () => {
    renderTable();
    const disabled = getComputedStyle(cellOf(rows()[2], 'name'));

    expect(disabled.textDecoration).toContain('line-through');
    expect(disabled.opacity).toBe('0.2');
  });

  it('draws none of the parts that are the table’s own', () => {
    renderTable({
      data: [
        {
          id: 1,
          name: 'Orders',
          // an effect held in a wider object: its alignment and size are not the row's to set
          _effect: { lineThrough: true, textAlign: 'center', textSize: '40px' } as never,
        },
      ],
    });
    const name = getComputedStyle(cellOf(rows()[0], 'name'));

    expect(name.textDecoration).toContain('line-through');
    expect(name.textAlign).not.toBe('center');
    expect(name.fontSize).not.toBe('40px');
  });

  it('is drawn from the same rules as any element’s effect', () => {
    render(
      <ReqoreUIProvider>
        <ReqoreSpan effect={{ lineThrough: true, opacity: 0.5, italic: true, uppercase: true }}>
          Orders
        </ReqoreSpan>
      </ReqoreUIProvider>
    );
    const span = getComputedStyle(document.querySelector('.reqore-span')!);

    expect(span.textDecoration).toContain('line-through');
    expect(span.opacity).toBe('0.5');
    expect(span.fontStyle).toBe('italic');
    expect(span.textTransform).toBe('uppercase');
  });
});

describe('every cell names its column', () => {
  it('carries `data-reqore-table-column-id` in each row', () => {
    renderTable();

    for (const row of rows()) {
      const ids = Array.from(row.querySelectorAll<HTMLElement>('.reqore-table-cell')).map(
        (cell) => cell.dataset.reqoreTableColumnId
      );
      expect(ids).toEqual(['id', 'name', 'remove']);
    }
  });
});

describe('`bodyRef`', () => {
  it('holds the body the rows scroll in, as an object ref or a callback', () => {
    const objectRef = { current: null as HTMLDivElement | null };
    const callback = vi.fn();
    const { unmount } = renderTable({ bodyRef: objectRef });

    expect(objectRef.current).toBe(document.querySelector('.reqore-table-body'));
    expect(objectRef.current?.querySelectorAll('.reqore-table-row')).toHaveLength(3);
    unmount();

    renderTable({ bodyRef: callback });
    expect(callback).toHaveBeenCalledWith(document.querySelector('.reqore-table-body'));
  });

  it('is empty while the table has no rows to draw', () => {
    const objectRef = { current: null as HTMLDivElement | null };
    renderTable({ bodyRef: objectRef, data: [] });

    expect(objectRef.current).toBeNull();
  });
});

describe('`renderExpandedRow`’s `rowRef`', () => {
  it('is the row the panel opened from, with its cells by column', () => {
    const seen: (HTMLElement | null)[] = [];
    const Detail = ({ context }: { context: IReqoreTableExpandedRowContext }) => {
      useEffect(() => {
        seen.push(context.rowRef.current);
      }, [context]);

      return <div className='detail' />;
    };

    renderTable({
      renderExpandedRow: (_row, context) => <Detail context={context} />,
    });

    act(() => {
      fireEvent.click(cellOf(rows()[1], 'name'));
    });

    expect(document.querySelector('.detail')).toBeInTheDocument();
    const row = seen[seen.length - 1];
    expect(row).toBe(rows()[1]);
    expect(row?.classList.contains('reqore-table-row')).toBe(true);
    expect(cellOf(row!, 'name')).toHaveTextContent('Returns');
  });
});

describe('a table and a collection are as narrow as their parent makes them', () => {
  it('draws their roots with `min-width: 0`', () => {
    renderTable();
    expect(getComputedStyle(document.querySelector('.reqore-table')!).minWidth).toMatch(/^0(px)?$/);

    render(
      <ReqoreUIProvider>
        <ReqoreLayoutContent>
          <ReqoreCollection items={[{ label: 'Orders' }]} />
        </ReqoreLayoutContent>
      </ReqoreUIProvider>
    );
    expect(getComputedStyle(document.querySelector('.reqore-collection')!).minWidth).toMatch(
      /^0(px)?$/
    );
  });
});
