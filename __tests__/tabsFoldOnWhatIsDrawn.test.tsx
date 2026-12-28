import { act, fireEvent, render } from '@testing-library/react';
import { ReqoreContent, ReqoreLayoutContent, ReqoreTabs, ReqoreUIProvider } from '../src';
import { IReqoreTabsProps } from '../src/components/Tabs';

/**
 * jsdom has no layout. A tab is drawn at 10px a letter (its count's digits included) and "More" at
 * 40px, far below the estimates of the same labels; the gaps are the strip's own 5px.
 */
let room = 0;
let letter = 10;
let draws = 0;
/** What a tab says: a button holds its label three times, for its hover animation. */
const says = (tab: Element) => (tab.textContent ?? '').replace(/^(.+)\1\1/, '$1');
const isTab = (box: Element) => !!box.parentElement?.classList.contains('reqore-tabs-list');

beforeEach(() => {
  letter = 10;
  vi.spyOn(Element.prototype, 'clientWidth', 'get').mockImplementation(function (this: Element) {
    return this.classList.contains('reqore-tabs-list') ? room : 0;
  });
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    if (this.classList.contains('reqore-tabs-list')) draws++;
    const width = this.classList.contains('reqore-tabs-list')
      ? room
      : !isTab(this)
      ? 0
      : this.querySelector('.reqore-tabs-list-item-menu') ||
        this.classList.contains('reqore-tabs-list-item-menu')
      ? 40
      : says(this).length * letter;
    return { width, left: 0, right: width, top: 0, bottom: 0, height: 0 } as DOMRect;
  });
});
afterEach(() => {
  vi.restoreAllMocks();
});

const NAMES = ['Alpha', 'Bravo', 'Delta', 'Hotel', 'India'];
const tabs = (suffix = '', badge?: number): IReqoreTabsProps['tabs'] =>
  NAMES.map((name) => ({ id: name, label: `${name}${suffix}`, badge }));
const strip = (props: Partial<IReqoreTabsProps>) => (
  <ReqoreUIProvider>
    <ReqoreLayoutContent>
      <ReqoreContent>
        <ReqoreTabs tabs={tabs()} activeTab='Alpha' {...props} />
      </ReqoreContent>
    </ReqoreLayoutContent>
  </ReqoreUIProvider>
);
/** The tabs in the row, "More" left out. */
const shown = () =>
  Array.from(document.querySelector('.reqore-tabs-list')!.children)
    .map(says)
    .filter((label) => label !== 'More');
const fresh = (props: Partial<IReqoreTabsProps> = {}) => {
  const { unmount } = render(strip(props));
  const labels = shown();
  unmount();
  return labels;
};

test.each([
  ['names', () => tabs(' is loading')],
  ['counts', () => tabs('', 1234567)],
])('a strip whose %s got shorter while it was folded is folded as a new one', (_what, before) => {
  room = 220;
  const wanted = fresh();
  expect(wanted).toHaveLength(3);

  const { rerender } = render(strip({ tabs: before() }));
  expect(shown().length).toBeLessThan(3);
  rerender(strip({}));
  expect(shown()).toEqual(wanted);
});

test('tabs that arrive in a drawn strip are folded on their drawn widths, not on an estimate', () => {
  // the icon and the padding are reckoned, and not drawn here: the estimate is twice the width
  room = 160;
  letter = 6;
  const wide = tabs().map((tab) => ({ ...tab, icon: 'User3Line' as const }));
  const wanted = fresh({ tabs: wide });
  expect(wanted).toHaveLength(3);

  const { rerender } = render(strip({ tabs: wide.slice(0, 1) }));
  rerender(strip({ tabs: wide }));
  expect(shown()).toEqual(wanted);
});

test('a strip drawn in another size measures its folded tabs again', () => {
  room = 220;
  letter = 20;
  const { rerender } = render(strip({}));
  expect(shown()).toHaveLength(1);
  letter = 10;
  rerender(strip({ size: 'small' }));
  expect(shown()).toHaveLength(3);
});

test('the same tabs again, or a folded tab measured before, draw nothing extra', () => {
  room = 220;
  const { rerender } = render(strip({}));
  const rerendersOnce = (next: Partial<IReqoreTabsProps>) => {
    draws = 0;
    rerender(strip(next));
    return draws;
  };
  const once = rerendersOnce({ tabs: tabs() });
  const renamed = tabs().map((tab) => (tab.id === 'India' ? { ...tab, label: 'Ink' } : tab));
  expect(rerendersOnce({ tabs: renamed })).toBeGreaterThan(once);
  expect(rerendersOnce({ tabs: tabs() })).toBe(once);
  expect(shown()).toEqual(['Alpha', 'Bravo', 'Delta']);
});

test('an open menu keeps its row while a count in it changes, and the strip folds again once it closes', () => {
  vi.useFakeTimers();
  try {
    room = 220;
    const onToggleChange = vi.fn();
    const props = { overflowPopoverProps: { onToggleChange } };
    const { rerender } = render(strip({ ...props, tabs: tabs(' is loading') }));
    const before = shown().length;
    const more = document.querySelector('.reqore-tabs-list-item-menu')!;
    act(() => {
      fireEvent.mouseEnter(more);
      vi.advanceTimersByTime(1000);
    });
    expect(onToggleChange).toHaveBeenLastCalledWith(true, expect.anything());
    expect(document.querySelector('.reqore-menu')).not.toBeNull();

    rerender(strip(props));
    expect(document.querySelector('.reqore-menu')).not.toBeNull();
    expect(document.querySelector('.reqore-tabs-list-item-menu')).toBe(more);
    expect(shown().length).toBeGreaterThanOrEqual(before);

    act(() => {
      fireEvent.keyDown(document, { key: 'Escape' });
      vi.advanceTimersByTime(1000);
    });
    expect(document.querySelector('.reqore-menu')).toBeNull();
    expect(shown()).toHaveLength(3);
  } finally {
    vi.useRealTimers();
  }
});
