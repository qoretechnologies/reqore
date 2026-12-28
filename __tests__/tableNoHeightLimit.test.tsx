import { render } from '@testing-library/react';
import { ReqoreLayoutContent, ReqoreTable, ReqoreUIProvider } from '../src';

beforeAll(() => {
  vi.setConfig({ testTimeout: 30000 });
  // a clamped cell watches its own size, which jsdom cannot
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
  );
});

afterAll(() => vi.unstubAllGlobals());

test('a row whose maximum height is 0 has no limit, and keeps its padding', () => {
  const { container } = render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreTable
          wrap
          maxCellHeight={60}
          columns={[{ dataId: 'words', header: { label: 'Words' }, width: 200 }]}
          data={[{ words: 'Clamped' }, { words: 'Open', _maxHeight: 0 }]}
          fill
        />
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );
  const [clamped, open] = Array.from(container.querySelectorAll('.reqore-table-cell')).map((cell) =>
    getComputedStyle(cell)
  );

  expect(clamped.maxHeight).toBe('60px');
  expect(open.maxHeight).not.toBe('60px');
  expect(clamped.paddingLeft).toBe('10px');
  expect([open.paddingLeft, open.paddingTop]).toEqual([clamped.paddingLeft, clamped.paddingTop]);
});
