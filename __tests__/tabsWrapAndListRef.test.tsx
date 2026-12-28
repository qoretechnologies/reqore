// Copyright 2026 Qore Technologies, s.r.o.
import { render } from '@testing-library/react';
import { ReactNode } from 'react';
import {
  ReqoreContent,
  ReqoreLayoutContent,
  ReqoreTabs,
  ReqoreTabsContent,
  ReqoreUIProvider,
} from '../src';
import { IReqoreTabsProps } from '../src/components/Tabs';

/**
 * A row of tabs that wraps instead of folding into "More" (`overflow='wrap'`), and the list
 * handed to a host (`listRef`).
 */
const TABS = [
  'Overview',
  'Documents',
  'Sources',
  'Retrieval',
  'Evaluation',
  'Access',
  'History',
  'Settings',
].map((label) => ({ id: label.toLowerCase(), label }));

const inProvider = (children: ReactNode) =>
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>{children}</ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

const renderTabs = (props: Partial<IReqoreTabsProps> = {}) =>
  inProvider(
    <ReqoreTabs tabs={TABS} activeTab='overview' _testWidth={200} {...props}>
      <ReqoreTabsContent tabId='overview'>The overview</ReqoreTabsContent>
    </ReqoreTabs>
  );

/** How many of the tabs are drawn in the row itself, not folded into "More". */
const flexWrapOf = (container: HTMLElement) =>
  getComputedStyle(container.querySelector('.reqore-tabs-list')!).flexWrap;

const drawnLabels = (container: HTMLElement) => {
  const fold = '.reqore-tabs-list-item-menu';
  const items = Array.from(container.querySelector('.reqore-tabs-list')!.children).filter(
    (item) => !item.querySelector(fold) && !item.matches(fold)
  );
  return TABS.filter(({ label }) => items.some((item) => item.textContent?.includes(label))).length;
};

describe("ReqoreTabs overflow='wrap'", () => {
  it('folds the tabs that do not fit into "More" by default', () => {
    const { container } = renderTabs();
    expect(container.querySelector('.reqore-tabs-list-item-menu')).not.toBeNull();
    expect(drawnLabels(container)).toBeGreaterThan(0);
    expect(drawnLabels(container)).toBeLessThan(TABS.length);
    expect(flexWrapOf(container)).not.toBe('wrap');
  });

  it('folds nothing and wraps the row onto more lines', () => {
    const { container } = renderTabs({ overflow: 'wrap' });
    expect(container.querySelector('.reqore-tabs-list-item-menu')).toBeNull();
    expect(drawnLabels(container)).toBe(TABS.length);
    expect(flexWrapOf(container)).toBe('wrap');
  });

  it('is ignored by a vertical list', () => {
    const { container } = renderTabs({ overflow: 'wrap', vertical: true });
    expect(flexWrapOf(container)).not.toBe('wrap');
  });
});

describe('ReqoreTabs listRef', () => {
  it('hands an object ref and a callback the tab list', () => {
    const objectRef = { current: null as HTMLDivElement | null };
    const callback = vi.fn();
    const { container } = inProvider(
      <>
        <ReqoreTabs tabs={TABS} listRef={objectRef} className='first'>
          <ReqoreTabsContent tabId='overview'>The overview</ReqoreTabsContent>
        </ReqoreTabs>
        <ReqoreTabs tabs={TABS} listRef={callback} className='second'>
          <ReqoreTabsContent tabId='overview'>The overview</ReqoreTabsContent>
        </ReqoreTabs>
      </>
    );
    expect(objectRef.current).toBe(container.querySelector('.first .reqore-tabs-list'));
    expect(callback).toHaveBeenLastCalledWith(container.querySelector('.second .reqore-tabs-list'));
  });

  it('hands the list to a new ref given, and null to the one it replaces', () => {
    const first = vi.fn();
    const second = vi.fn();
    const tree = (listRef: (node: HTMLDivElement | null) => void) => (
      <ReqoreUIProvider>
        <ReqoreLayoutContent>
          <ReqoreContent>
            <ReqoreTabs tabs={TABS} listRef={listRef}>
              <ReqoreTabsContent tabId='overview'>The overview</ReqoreTabsContent>
            </ReqoreTabs>
          </ReqoreContent>
        </ReqoreLayoutContent>
      </ReqoreUIProvider>
    );
    const { container, rerender } = render(tree(first));
    const list = container.querySelector('.reqore-tabs-list');
    expect(first).toHaveBeenLastCalledWith(list);
    rerender(tree(second));
    expect(first).toHaveBeenLastCalledWith(null);
    expect(second).toHaveBeenLastCalledWith(list);
  });

  it('is null while the list is not drawn', () => {
    const objectRef = { current: null as HTMLDivElement | null };
    inProvider(
      <ReqoreTabs tabs={TABS} listRef={objectRef} hideTabsList>
        <ReqoreTabsContent tabId='overview'>The overview</ReqoreTabsContent>
      </ReqoreTabs>
    );
    expect(objectRef.current).toBeNull();
  });
});
