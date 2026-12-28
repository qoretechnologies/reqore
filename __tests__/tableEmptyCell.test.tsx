import { render } from '@testing-library/react';
import { ReqoreLayoutContent, ReqoreTable, ReqoreUIProvider } from '../src';
import { TReqoreTableColumnContent } from '../src/components/Table';

/* What a column's `content` function returns is what its cell shows: nothing, where it returns nothing to show. */

beforeAll(() => {
  vi.setConfig({ testTimeout: 30000 });
});

const cellsFor = (content: TReqoreTableColumnContent): string[] => {
  const { container } = render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreTable
          columns={[{ dataId: 'failed', header: { label: 'Failed' }, width: 120, cell: { content } }]}
          data={[{ failed: 0 }, { failed: 7 }]}
          fill
        />
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  return Array.from(container.querySelectorAll('.reqore-table-cell')).map((cell) => cell.textContent ?? '');
};

test('null leaves the cell empty, never the raw value', () => {
  expect(cellsFor(({ failed }) => (failed ? <b>{failed} failed</b> : null))).toEqual(['', '7 failed']);
});

test('false leaves the cell empty, as `failed > 0 && …` gives it', () => {
  expect(cellsFor(({ failed }) => failed > 0 && <b>{failed} failed</b>)).toEqual(['', '7 failed']);
});

test("undefined leaves the row's own value", () => {
  expect(cellsFor(() => undefined)).toEqual(['0', '7']);
});
