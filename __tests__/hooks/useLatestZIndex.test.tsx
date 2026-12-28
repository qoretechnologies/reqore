import { renderHook } from '@testing-library/react';
import { ReqoreUIProvider, useLatestZIndex } from '../../src';

const wrapper = ({ children }: any) => <ReqoreUIProvider>{children}</ReqoreUIProvider>;

test('useLatestZIndex returns incremental z indexes', () => {
  const { result } = renderHook(() => [useLatestZIndex(), useLatestZIndex()], { wrapper });
  const [first, second] = result.current;

  // over everything the page itself stacks, and each asked for after another is over it
  expect(first).toBeGreaterThan(9000);
  expect(second).toBeGreaterThan(first);
});
