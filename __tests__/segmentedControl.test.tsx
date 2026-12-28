import { act, fireEvent, render } from '@testing-library/react';
import { getContrast, getLuminance, parseToRgb } from 'polished';
import { vi } from 'vitest';
import { getSegmentedControlSurfaces } from '../src/components/SegmentedControl';
import { DEFAULT_THEME, IReqoreTheme } from '../src/constants/theme';
import { getReadableColorFrom } from '../src/helpers/colors';
import {
  ReqoreContent,
  ReqoreIcon,
  ReqoreLayoutContent,
  ReqoreSegmentedControl,
  ReqoreUIProvider,
} from '../src';

const defaultItems = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
  { value: 'year', label: 'Year' },
];

const renderControl = (props = {}) =>
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreSegmentedControl items={defaultItems} value='day' {...props} />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

test('Renders <SegmentedControl /> with correct number of items', () => {
  renderControl();

  expect(document.querySelectorAll('.reqore-segmented-control').length).toBe(1);
  expect(document.querySelectorAll('.reqore-segmented-control-item').length).toBe(4);
});

test('Renders nothing when items array is empty', () => {
  renderControl({ items: [] });

  expect(document.querySelectorAll('.reqore-segmented-control').length).toBe(0);
});

test('Has correct ARIA attributes', () => {
  renderControl();

  const container = document.querySelector('.reqore-segmented-control')!;
  expect(container.getAttribute('role')).toBe('radiogroup');

  const items = document.querySelectorAll('.reqore-segmented-control-item');
  items.forEach((item) => {
    expect(item.getAttribute('role')).toBe('radio');
  });

  // First item is selected
  expect(items[0].getAttribute('aria-checked')).toBe('true');
  expect(items[1].getAttribute('aria-checked')).toBe('false');
});

/* A radio group is ONE tab stop (WAI-ARIA radio group pattern): Tab reaches the
   selected item, and the arrow keys move between items. This used to assert that
   every item was a tab stop — which is what the button did while it overwrote the
   `tabIndex` the control gives each item, not what the control asks for. */
test('The selected item is the one tab stop, and the arrow keys move it', () => {
  renderControl();

  const tabStops = () =>
    Array.from(document.querySelectorAll('.reqore-segmented-control-item')).map((item) =>
      item.getAttribute('tabindex')
    );

  expect(tabStops()).toEqual(['0', '-1', '-1', '-1']);

  fireEvent.keyDown(document.querySelector('.reqore-segmented-control')!, { key: 'ArrowRight' });

  expect(tabStops()).toEqual(['-1', '0', '-1', '-1']);
  expect(document.activeElement).toBe(
    document.querySelectorAll('.reqore-segmented-control-item')[1]
  );
});

test('Calls onChange when clicking an item', () => {
  const onChange = vi.fn();
  renderControl({ onChange });

  const items = document.querySelectorAll('.reqore-segmented-control-item');
  fireEvent.click(items[2]); // Click "Month"
  expect(onChange).toHaveBeenCalledWith('month');
});

test('Does not call onChange when disabled', () => {
  const onChange = vi.fn();
  renderControl({ onChange, disabled: true });

  const items = document.querySelectorAll('.reqore-segmented-control-item');
  fireEvent.click(items[2]);
  expect(onChange).not.toHaveBeenCalled();
});

test('Does not call onChange when readOnly', () => {
  const onChange = vi.fn();
  renderControl({ onChange, readOnly: true });

  const items = document.querySelectorAll('.reqore-segmented-control-item');
  fireEvent.click(items[2]);
  expect(onChange).not.toHaveBeenCalled();
});

test('Skips disabled items in keyboard navigation', () => {
  const onChange = vi.fn();
  renderControl({
    onChange,
    items: [
      { value: 'a', label: 'A' },
      { value: 'b', label: 'B', disabled: true },
      { value: 'c', label: 'C' },
    ],
    value: 'a',
  });

  const container = document.querySelector('.reqore-segmented-control')!;
  fireEvent.keyDown(container, { key: 'ArrowRight' });
  // Should skip 'b' (disabled) and select 'c'
  expect(onChange).toHaveBeenCalledWith('c');
});

test('Keyboard ArrowRight wraps to first item', () => {
  const onChange = vi.fn();
  renderControl({ onChange, value: 'year' });

  const container = document.querySelector('.reqore-segmented-control')!;
  fireEvent.keyDown(container, { key: 'ArrowRight' });
  expect(onChange).toHaveBeenCalledWith('day');
});

test('Keyboard ArrowLeft wraps to last item', () => {
  const onChange = vi.fn();
  renderControl({ onChange, value: 'day' });

  const container = document.querySelector('.reqore-segmented-control')!;
  fireEvent.keyDown(container, { key: 'ArrowLeft' });
  expect(onChange).toHaveBeenCalledWith('year');
});

test('Keyboard Home selects first enabled item', () => {
  const onChange = vi.fn();
  renderControl({ onChange, value: 'month' });

  const container = document.querySelector('.reqore-segmented-control')!;
  fireEvent.keyDown(container, { key: 'Home' });
  expect(onChange).toHaveBeenCalledWith('day');
});

test('Keyboard End selects last enabled item', () => {
  const onChange = vi.fn();
  renderControl({ onChange, value: 'day' });

  const container = document.querySelector('.reqore-segmented-control')!;
  fireEvent.keyDown(container, { key: 'End' });
  expect(onChange).toHaveBeenCalledWith('year');
});

test('allowDeselect clears value when clicking active item', () => {
  const onChange = vi.fn();
  renderControl({ onChange, value: 'day', allowDeselect: true });

  const items = document.querySelectorAll('.reqore-segmented-control-item');
  fireEvent.click(items[0]); // Click currently selected "Day"
  expect(onChange).toHaveBeenCalledWith(undefined);
});

test('Renders with different sizes', () => {
  renderControl({ size: 'small' });
  expect(document.querySelectorAll('.reqore-segmented-control').length).toBe(1);
});

test('Renders with intent', () => {
  renderControl({ intent: 'success' });
  expect(document.querySelectorAll('.reqore-segmented-control').length).toBe(1);
});

test('Renders with pill shape', () => {
  renderControl({ pill: true });
  expect(document.querySelectorAll('.reqore-segmented-control').length).toBe(1);
});

test('Per-item disabled prevents clicking that item', () => {
  const onChange = vi.fn();
  renderControl({
    onChange,
    items: [
      { value: 'a', label: 'A' },
      { value: 'b', label: 'B', disabled: true },
      { value: 'c', label: 'C' },
    ],
    value: 'a',
  });

  const items = document.querySelectorAll('.reqore-segmented-control-item');
  fireEvent.click(items[1]); // Click disabled "B"
  expect(onChange).not.toHaveBeenCalled();
});

test('Selects first item by default when no value or defaultValue provided', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreSegmentedControl items={defaultItems} />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  const items = document.querySelectorAll('.reqore-segmented-control-item');
  expect(items[0].getAttribute('aria-checked')).toBe('true');
});

test('Shows "More" dropdown when items overflow container width', () => {
  renderControl({
    _testWidth: 150,
    items: [
      { value: 'day', label: 'Day' },
      { value: 'week', label: 'Week' },
      { value: 'month', label: 'Month' },
      { value: 'year', label: 'Year' },
    ],
    value: 'day',
  });

  // Should have a "More" button
  expect(document.querySelectorAll('.reqore-segmented-control-more').length).toBe(1);
  // Should have fewer visible items than total
  const visibleItems = document.querySelectorAll('.reqore-segmented-control-item');
  expect(visibleItems.length).toBeLessThan(4);
});

test('Keeps the chosen segment on screen while a plain one can fold in its place', () => {
  const items = [
    { value: 'day', label: 'Day' },
    { value: 'week', label: 'Week' },
    { value: 'month', label: 'Month' },
    { value: 'year', label: 'Year' },
  ];
  const shown = () =>
    Array.from(document.querySelectorAll('.reqore-segmented-control-item')).filter(
      (item) => !item.classList.contains('reqore-segmented-control-more')
    );
  // the widest row that folds something, and still has a segment beside the fold
  for (let width = 400; width >= 100; width -= 10) {
    const { unmount } = renderControl({ _testWidth: width, items, value: 'year' });
    if (document.querySelector('.reqore-segmented-control-more') && shown().length) break;
    unmount();
  }

  const more = document.querySelector('.reqore-segmented-control-more')!;
  // the chosen "Year", last in the row, is drawn as a segment; the fold holds plain ones
  expect(shown().some((item) => item.textContent?.includes('Year'))).toBe(true);
  expect(more.textContent).not.toContain('Year');
});

test('Shows the chosen item\'s label on "More" only when nothing else can fold', () => {
  renderControl({
    _testWidth: 60,
    items: [
      { value: 'day', label: 'Day' },
      { value: 'week', label: 'Week' },
      { value: 'month', label: 'Month' },
      { value: 'year', label: 'Year' },
    ],
    value: 'year',
  });

  const moreButton = document.querySelector('.reqore-segmented-control-more');
  expect(moreButton).toBeTruthy();
  // no room even for the chosen segment beside the fold: it folds and lends its label
  expect(moreButton!.textContent).toContain('Year');
  // ...and is marked the way a visible selected segment is: by the highlight, not a fill
  expect(document.querySelector('.reqore-segmented-control-indicator')).toBeTruthy();
});

/**
 * The geometry a browser reports for a container whose border-box starts at 20, `width` px
 * wide, with a 1px border and 3px padding, so its first 55px item starts at 24. `scale` is
 * an ancestor's transform (a modal zooms in from 0.5): it shrinks every drawn rect, while
 * layout sizes (`offsetWidth`, rounded to a whole pixel, and `clientLeft`) stay as they are.
 * Returns the function that puts the real geometry back.
 */
const mockGeometry = ({ scale = 1, width = 255 }: { scale?: number; width?: number } = {}) => {
  const realRect = Element.prototype.getBoundingClientRect;
  const realClientLeft = Object.getOwnPropertyDescriptor(Element.prototype, 'clientLeft');
  const realOffsetWidth = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetWidth');
  const isContainer = (el: Element) => el.classList.contains('reqore-segmented-control');
  // A button carries its label twice (the copy that swaps in on hover), so match a prefix.
  const itemIndex = (el: Element) => {
    const button = el.matches('button') ? el : el.querySelector('button.reqore-segmented-control-item');
    const text = button?.textContent?.trim() ?? '';
    return ['Day', 'Week', 'Month', 'Year'].findIndex((label) => text.startsWith(label));
  };
  const drawn = (left: number, boxWidth: number) =>
    ({
      top: 20 * scale,
      bottom: 66 * scale,
      height: 46 * scale,
      x: left * scale,
      y: 20 * scale,
      left: left * scale,
      right: (left + boxWidth) * scale,
      width: boxWidth * scale,
      toJSON: () => ({}),
    }) as DOMRect;

  Element.prototype.getBoundingClientRect = function (this: Element) {
    if (isContainer(this)) {
      return drawn(20, width);
    }
    // The measured node is an item's wrapper (holding exactly one item button) or the
    // button itself; the container holds them all and was answered above.
    const isItem =
      this.matches('button.reqore-segmented-control-item') ||
      this.querySelectorAll('button.reqore-segmented-control-item').length === 1;
    const index = isItem ? itemIndex(this) : -1;
    return index >= 0 ? drawn(24 + index * 55, 55) : drawn(0, 0);
  };
  Object.defineProperty(Element.prototype, 'clientLeft', {
    configurable: true,
    get(this: Element) {
      return isContainer(this) ? 1 : 0;
    },
  });
  Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {
    configurable: true,
    get(this: HTMLElement) {
      return isContainer(this) ? Math.round(width) : 0;
    },
  });

  return () => {
    Element.prototype.getBoundingClientRect = realRect;
    if (realClientLeft) {
      Object.defineProperty(Element.prototype, 'clientLeft', realClientLeft);
    } else {
      delete (Element.prototype as any).clientLeft;
    }
    if (realOffsetWidth) {
      Object.defineProperty(HTMLElement.prototype, 'offsetWidth', realOffsetWidth);
    } else {
      delete (HTMLElement.prototype as any).offsetWidth;
    }
  };
};

const highlightOf = (
  props: Parameters<typeof renderControl>[0],
  geometry?: Parameters<typeof mockGeometry>[0]
) => {
  const restore = mockGeometry(geometry);
  try {
    const { container } = renderControl(props);
    const highlight = container.querySelector<HTMLElement>('.reqore-segmented-control-indicator');
    return { transform: highlight?.style.transform, width: highlight?.style.width };
  } finally {
    restore();
  }
};

/**
 * The highlight's offset is measured from the container's PADDING edge (21), so Week, which
 * starts at 24 + 55 = 79, needs `translateX(58px)`. Measured from the border edge and
 * corrected by the padding, as it was, it came out 2px left of the item.
 */
test('Positions the highlight under the active item from the padding edge', () => {
  expect(highlightOf({ value: 'week' })).toEqual({ transform: 'translateX(58px)', width: '55px' });
});

/**
 * A control in a modal measures itself while the modal zooms in from scale(0.5). The drawn
 * rects are half size there, and the highlight used to keep that half width and offset once
 * the zoom ended. It is measured in layout pixels now, so it matches the item at any scale.
 */
test('Measures the highlight in layout pixels while an ancestor is scaled', () => {
  expect(highlightOf({ value: 'week' }, { scale: 0.5 })).toEqual({
    transform: 'translateX(58px)',
    width: '55px',
  });
  expect(highlightOf({ value: 'month' }, { scale: 0.75 })).toEqual({
    transform: 'translateX(113px)',
    width: '55px',
  });
});

/**
 * `offsetWidth` rounds a 254.6px container to 255. That difference is rounding, not a
 * transform, so the drawn rects are used as they are and the highlight keeps its sub-pixel
 * position instead of drifting by the rounding ratio.
 */
test('Does not take a rounded layout width for a transform', () => {
  expect(highlightOf({ value: 'week' }, { width: 254.6 })).toEqual({
    transform: 'translateX(58px)',
    width: '55px',
  });
});

/* ------------------------------------------------------------------------------------------------
 * Per-item props
 * ---------------------------------------------------------------------------------------------- */

const segments = () =>
  Array.from(
    document.querySelectorAll(
      'button.reqore-segmented-control-item:not(.reqore-segmented-control-more)'
    )
  ) as HTMLElement[];

test('An item’s props reach its button: data, aria, id, class merged, style', () => {
  renderControl({
    items: [
      {
        value: 'monthly',
        label: 'Monthly',
        props: {
          'data-track-click': 'pricing-cycle',
          'data-track-label': 'monthly',
          'aria-label': 'Bill monthly',
          id: 'cycle-monthly',
          className: 'cycle',
          style: { minWidth: 120 },
        },
      },
      { value: 'yearly', label: 'Yearly', props: { 'data-track-click': 'pricing-cycle' } },
    ],
    value: 'monthly',
  });

  const [monthly, yearly] = segments();

  expect(monthly.getAttribute('data-track-click')).toBe('pricing-cycle');
  expect(monthly.getAttribute('data-track-label')).toBe('monthly');
  expect(monthly.getAttribute('aria-label')).toBe('Bill monthly');
  expect(monthly.id).toBe('cycle-monthly');
  expect(monthly.classList.contains('cycle')).toBe(true);
  expect(monthly.classList.contains('reqore-segmented-control-item')).toBe(true);
  expect(monthly.style.minWidth).toBe('120px');
  expect(yearly.getAttribute('data-track-click')).toBe('pricing-cycle');
  expect(yearly.hasAttribute('data-track-label')).toBe(false);
});

test('An item’s props cannot break the radio group the control runs', () => {
  const onChange = vi.fn();

  renderControl({
    items: [
      { value: 'a', label: 'A' },
      {
        value: 'b',
        label: 'B',
        props: { disabled: true, 'aria-disabled': false, minimal: true },
      },
    ],
    value: 'a',
    onChange,
  });

  const [, b] = segments();

  expect(b.getAttribute('role')).toBe('radio');
  expect(b.getAttribute('aria-checked')).toBe('false');
  expect(b.getAttribute('tabindex')).toBe('-1');
  // `disabled` is the control's: the item does not set it, so the segment stays enabled.
  expect(b).not.toBeDisabled();

  fireEvent.click(b);
  expect(onChange).toHaveBeenCalledWith('b');
});

test('The item’s own fields win over its props; its props fill the ones it leaves unset', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreSegmentedControl
            items={[
              { value: 'a', label: 'A', icon: 'SunLine', props: { icon: 'MoonLine', badge: 2 } },
              { value: 'b', label: 'B', props: { icon: 'MoonLine' } },
            ]}
            value='a'
          />
          <ReqoreIcon icon='SunLine' className='reference-sun' />
          <ReqoreIcon icon='MoonLine' className='reference-moon' />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  const glyph = (element: Element) => element.querySelector('svg')?.innerHTML;
  const sun = glyph(document.querySelector('.reference-sun'));
  const moon = glyph(document.querySelector('.reference-moon'));
  const [a, b] = segments();
  const icons = (segment: HTMLElement) =>
    Array.from(segment.querySelectorAll('.reqore-icon')).map(glyph).filter(Boolean);

  expect(sun).not.toBe(moon);
  // A's own icon wins; the badge it does not set comes from its props.
  expect(icons(a)).toContain(sun);
  expect(icons(a)).not.toContain(moon);
  expect(a.querySelector('.reqore-tag')).toBeTruthy();
  // B sets no icon, so its props' icon is used.
  expect(icons(b)).toContain(moon);
});

test('A segment folded into the More menu passes its props to its menu item', () => {
  renderControl({
    _testWidth: 150,
    items: [
      { value: 'day', label: 'Day' },
      { value: 'week', label: 'Week' },
      { value: 'month', label: 'Month' },
      { value: 'year', label: 'Year', props: { 'data-track-label': 'year' } },
    ],
    value: 'day',
  });

  const more = document.querySelector('.reqore-segmented-control-more') as HTMLElement;

  expect(more).toBeTruthy();
  fireEvent.mouseEnter(more);
  fireEvent.click(more);

  const menuItem = document.querySelector('.reqore-menu-item[data-track-label="year"]');

  expect(menuItem).toBeTruthy();
});

test('foldToFit draws the control inside a slot and keeps every segment at its own width', () => {
  renderControl({ foldToFit: true, fluid: true });

  const slot = document.querySelector('.reqore-segmented-control-slot');
  expect(slot).toBeTruthy();
  expect(slot!.querySelector('.reqore-segmented-control')).toBeTruthy();
  // `fluid` does not stretch the segments while folding: they keep their own width.
  const wrapper = document.querySelector('.reqore-segmented-control-item')!
    .parentElement as HTMLElement;
  expect(getComputedStyle(wrapper).flex).toBe('0 0 auto');
});

test('foldToFit keeps its slot at least as wide as the control fully folded', () => {
  renderControl({ foldToFit: true, value: 'day' });

  const slot = document.querySelector<HTMLElement>('.reqore-segmented-control-slot')!;
  // one "More" with the chosen label and the frame: a squeezed parent cannot take it lower
  expect(parseFloat(slot.style.minWidth)).toBeGreaterThan(20);
});

test('A segment folded to fit keeps its count in the More menu', () => {
  renderControl({
    foldToFit: true,
    _testWidth: 150,
    items: [
      { value: 'day', label: 'Day' },
      { value: 'week', label: 'Week' },
      { value: 'month', label: 'Month' },
      { value: 'year', label: 'Year', badge: { label: '42', appearance: 'text' } },
    ],
    value: 'day',
  });

  const more = document.querySelector('.reqore-segmented-control-more') as HTMLElement;
  expect(more).toBeTruthy();
  fireEvent.mouseEnter(more);
  fireEvent.click(more);

  const yearItem = Array.from(document.querySelectorAll('.reqore-menu-item')).find((item) =>
    item.textContent?.includes('Year')
  );
  expect(yearItem?.textContent).toContain('42');
});

test('foldToFit folds on the widths segments are drawn at, and a picked folded segment comes back', () => {
  // jsdom lays nothing out, so the drawn widths are given: a segment is 100px, "More" 60px
  // (40px if it ever carried a folded segment's label).
  const original = Element.prototype.getBoundingClientRect;
  Element.prototype.getBoundingClientRect = function (this: HTMLElement) {
    let width = 0;
    if (this.parentElement?.classList.contains('reqore-segmented-control')) {
      const more = this.querySelector('.reqore-segmented-control-more');
      width = more ? (more.textContent?.includes('More') ? 60 : 40) : 100;
    }
    return { width, height: 30, top: 0, left: 0, right: width, bottom: 30, x: 0, y: 0 } as DOMRect;
  };

  try {
    // 290px of room: two segments and "More" (260) fit, a third does not.
    renderControl({ foldToFit: true, _testWidth: 290, value: 'day' });
    const shown = () =>
      Array.from(document.querySelectorAll('.reqore-segmented-control-item'))
        .filter((item) => !item.classList.contains('reqore-segmented-control-more'))
        // the button draws its label more than once (for its bold width); read which one it is
        .map((item) => defaultItems.find((def) => item.textContent?.startsWith(def.label))?.label);
    expect(shown()).toEqual(['Day', 'Week']);

    const more = document.querySelector('.reqore-segmented-control-more') as HTMLElement;
    fireEvent.mouseEnter(more);
    fireEvent.click(more);
    const year = Array.from(document.querySelectorAll('.reqore-menu-item')).find((item) =>
      item.textContent?.includes('Year')
    ) as HTMLElement;
    fireEvent.click(year);

    // the chosen "Year" comes back on screen and a plain segment folds in its place: Day, Year
    // and "More" (260) fit on the drawn widths
    expect(shown()).toEqual(['Day', 'Year']);
    expect(document.querySelector('.reqore-segmented-control-more')?.textContent).not.toContain(
      'Year'
    );
  } finally {
    Element.prototype.getBoundingClientRect = original;
  }
});

describe('foldToFit folds on what is drawn, never for good on an estimate', () => {
  // jsdom has no layout: a segment is drawn 60px wide with or without its count, "+3 more" 70px and
  // "+3" 40px. The estimates of these labels are well above that.
  const drawnWidth = (box: Element) => {
    if (!box.parentElement?.classList.contains('reqore-segmented-control')) return 0;
    const more = box.querySelector('.reqore-segmented-control-more');
    if (more) return more.textContent?.includes('more') ? 70 : 40;
    return box.querySelector('.reqore-segmented-control-item') ? 60 : 0;
  };
  const items = [
    { value: 'all', label: 'All', badge: { label: 12 } },
    { value: 'failing', label: 'Failing', badge: { label: 3, intent: 'danger' as const } },
    { value: 'attention', label: 'Needs attention', badge: { label: 3, intent: 'warning' as const } },
    { value: 'healthy', label: 'Healthy and running', badge: { label: 3 } },
    { value: 'drafts', label: 'Drafts not released', badge: { label: 1 } },
  ];
  const control = (props = {}) => (
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreSegmentedControl
            foldToFit
            items={items}
            value='all'
            overflowLabel={(folded) => `+${folded.length} more`}
            {...props}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );
  const shown = () => document.querySelectorAll('[role="radio"]').length;
  const more = () => document.querySelector('.reqore-segmented-control-more')?.textContent;

  beforeEach(() => {
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: Element
    ) {
      return { width: drawnWidth(this) } as DOMRect;
    });
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  test('a segment that got its label or count while it was folded is measured again', () => {
    // 260px: three segments and "+2 more" (250)
    const { rerender } = render(control({ _testWidth: 260, items: items.slice(0, 1) }));
    rerender(control({ _testWidth: 260 }));
    expect(shown()).toBe(3);
    expect(more()).toContain('2 more');
  });

  test('a row that was narrower draws what a new row of its width draws', () => {
    const { unmount } = render(control({ _testWidth: 270 }));
    const fresh = [shown(), more()];
    expect(fresh[0]).toBe(3);
    unmount();

    const again = render(control({ _testWidth: 110, items: items.slice(0, 2) }));
    again.rerender(control({ _testWidth: 110 }));
    // room for the chosen segment and the short label only
    expect([shown(), more()?.includes('4')]).toEqual([1, true]);
    again.rerender(control({ _testWidth: 270 }));
    expect([shown(), more()]).toEqual(fresh);
  });

  test('a row folded before its data came in is fitted as a new row, without spare room', async () => {
    // 250px is exactly three segments and "+2 more": nothing to spare
    const loading = items.map(({ value, label }) => ({ value, label: `${label}, loading` }));
    const { rerender } = render(control({ _testWidth: 200, items: loading }));
    await act(() => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())));
    expect(shown()).toBe(2);
    // more room alone waits for spare room
    rerender(control({ _testWidth: 250, items: loading }));
    expect(shown()).toBe(2);
    await act(() => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())));
    rerender(control({ _testWidth: 250 }));
    expect(shown()).toBe(3);
  });

  test('a row whose counts turn red after it was folded is fitted as a new row', async () => {
    // A count that needs attention keeps its segment on screen, with the short "+2": 220px of 225px.
    const quiet = items.map((item) => ({ ...item, badge: { label: item.badge.label } }));
    const fresh = render(control({ _testWidth: 225 }));
    const wanted = [shown(), more()];
    expect(wanted[0]).toBe(3);
    fresh.unmount();

    const { rerender } = render(control({ _testWidth: 225, items: quiet }));
    expect(shown()).toBe(2);
    await act(() => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())));
    rerender(control({ _testWidth: 225 }));
    expect([shown(), more()]).toEqual(wanted);
  });

  test('measures nothing when the same counts, or other digits, arrive again', () => {
    // Every measurement reads the slot once.
    let measurements = 0;
    vi.mocked(Element.prototype.getBoundingClientRect).mockImplementation(function (this: Element) {
      if (this.classList.contains('reqore-segmented-control-slot')) measurements++;
      return { width: drawnWidth(this) } as DOMRect;
    });
    const arriving = (count: number, folded = 'Drafts not released') =>
      items.map((item) => ({
        ...item,
        label: item.value === 'drafts' ? folded : item.label,
        badge: { ...item.badge, label: item.value === 'drafts' ? count : item.badge.label },
      }));
    const { rerender } = render(control({ _testWidth: 260, items: arriving(1) }));
    expect(measurements).toBeGreaterThan(0);

    measurements = 0;
    rerender(control({ _testWidth: 260, items: arriving(1) }));
    // a count keeps its room whatever its digits
    rerender(control({ _testWidth: 260, items: arriving(27) }));
    expect(measurements).toBe(0);

    // a folded segment with another label is measured, once: drawn for it, then folded again
    rerender(control({ _testWidth: 260, items: arriving(27, 'Drafts') }));
    expect(measurements).toBe(1);
    rerender(control({ _testWidth: 260, items: arriving(27, 'Drafts') }));
    expect(measurements).toBe(1);
  });

  test('without a layout the fold still uses the estimates', () => {
    vi.restoreAllMocks();
    render(control({ _testWidth: 260 }));
    expect(shown()).toBeLessThan(items.length);
    expect(more()).toBeTruthy();
  });

  test('the slot keeps one floor before and after the folded row is drawn', () => {
    const floor = () =>
      document.querySelector<HTMLElement>('.reqore-segmented-control-slot')!.style.minWidth;
    const { rerender } = render(control());
    const before = floor();
    rerender(control({ _testWidth: 50 }));
    // everything folded into one button that carries the chosen segment's label
    expect(shown()).toBe(0);
    expect(more()).toContain('All');
    expect(floor()).toBe(before);
  });
});

test.each(['overflow button grows', 'host narrows'])('foldToFit refits when the %s', (change) => {
  // jsdom has no layout. Deliver a resize only to the observer watching the changed box.
  vi.useFakeTimers();
  const reportResize = new Map<Element, () => void>();
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(private callback: ResizeObserverCallback) {}
      observe(target: Element) {
        reportResize.set(target, () => {
          const entry = { target, contentRect: target.getBoundingClientRect() } as ResizeObserverEntry;
          this.callback([entry], this);
        });
      }
      unobserve(target: Element) {
        reportResize.delete(target);
      }
      disconnect() {}
    }
  );

  let availableWidth = 258;
  let fullLabelWidth = 124;
  const drawnWidth = (box: Element) => {
    if (box.classList.contains('reqore-segmented-control-slot')) return availableWidth + 8;
    if (!box.parentElement?.classList.contains('reqore-segmented-control')) return 0;
    const more = box.querySelector('.reqore-segmented-control-more');
    if (!more) return box.querySelector('.reqore-segmented-control-item') ? 130 : 0;
    return more.textContent?.includes('more') ? fullLabelWidth : 45;
  };
  const rect = vi
    .spyOn(Element.prototype, 'getBoundingClientRect')
    .mockImplementation(function (this: Element) {
      return { width: drawnWidth(this) } as DOMRect;
    });

  try {
    renderControl({
      foldToFit: true,
      items: defaultItems.slice(0, 2),
      overflowLabel: (hidden: unknown[]) => '+' + hidden.length + ' more',
    });
    const row = document.querySelector('.reqore-segmented-control')!;
    const more = row.querySelector('.reqore-segmented-control-more')!;
    const rowWidth = () =>
      Array.from(row.children).reduce((sum, box) => sum + drawnWidth(box), 0);
    expect(more.textContent).toContain('1 more');
    expect(rowWidth()).toBeLessThanOrEqual(availableWidth);

    const slot = row.parentElement!;
    const hostNarrows = change === 'host narrows';
    if (hostNarrows) availableWidth -= 10;
    else fullLabelWidth += 10;
    // The full label now spills six pixels past the room inside the frame.
    expect(rowWidth()).toBe(availableWidth + 6);
    act(() => reportResize.get(hostNarrows ? slot : more.parentElement!)!());
    expect(more.textContent).toContain('1 more');
    act(() => {
      vi.advanceTimersToNextFrame();
    });

    expect(row.querySelector('[aria-checked="true"]')?.textContent).toContain('Day');
    expect(row.querySelector('.reqore-segmented-control-more')?.textContent).not.toContain('more');
    expect(row.querySelector('.reqore-segmented-control-more')?.textContent).toContain('+1');
    expect(rowWidth()).toBeLessThanOrEqual(availableWidth);
    if (hostNarrows) {
      // The slot shrinks again, then gains enough room for both choices before the frame runs.
      availableWidth -= 1;
      act(() => reportResize.get(slot)!());
      availableWidth = 300;
      act(() => {
        vi.advanceTimersToNextFrame();
      });
      expect(row.querySelector('.reqore-segmented-control-more')).toBeTruthy();
      act(() => {
        vi.advanceTimersByTime(80);
      });
      expect(row.querySelector('.reqore-segmented-control-more')).toBeNull();
    }
  } finally {
    rect.mockRestore();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  }
});

test('fitSize makes the whole control the size of a button beside it', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreSegmentedControl
            size='small'
            fitSize
            items={[
              { value: 'a', label: 'All' },
              { value: 'b', label: 'Open' },
            ]}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );
  const item = document.querySelector('.reqore-segmented-control-item') as HTMLElement;
  // small = 32: the frame's 3px padding and 1px border, top and bottom, come out of the item.
  expect(item.style.height).toBe('24px');
});

describe('getSegmentedControlSurfaces: the chosen segment on the surfaces a theme names', () => {
  const SURFACES_DARK = {
    ...DEFAULT_THEME,
    main: '#121212',
    panel: { main: '#141417', border: '#2d2d33' },
    buttons: { main: '#1c1c20' },
  } as IReqoreTheme;
  const SURFACES_LIGHT = {
    ...DEFAULT_THEME,
    main: '#f4f4f6',
    panel: { main: '#ffffff', border: '#e2e2e8' },
    buttons: { main: '#efeff3' },
  } as IReqoreTheme;

  test('a theme that names no panel surface keeps the look derived from main', () => {
    expect(getSegmentedControlSurfaces({ ...DEFAULT_THEME, main: '#121212' })).toBeUndefined();
  });

  test('a control with a surface of its own (a customTheme or an intent) keeps it', () => {
    expect(
      getSegmentedControlSurfaces({ ...SURFACES_DARK, main: '#2a1a40', originalMain: '#121212' })
    ).toBeUndefined();
  });

  test.each([
    ['dark', SURFACES_DARK],
    ['light', SURFACES_LIGHT],
  ])('on a %s theme with named surfaces the chosen segment stands off its track', (_name, theme) => {
    const surfaces = getSegmentedControlSurfaces(theme)!;

    // The track is the button surface, edged with the panel hairline.
    expect(surfaces.track).toBe(theme.buttons!.main);
    expect(surfaces.trackEdge).toBe(theme.panel!.border);
    // The thumb is a step lighter than the track (it was darker on a dark theme)...
    expect(getLuminance(surfaces.thumb)).toBeGreaterThan(getLuminance(surfaces.track));
    // ...edged in a line that stands 3:1 against the track (WCAG 1.4.11)...
    expect(getContrast(surfaces.thumbEdge, surfaces.track)).toBeGreaterThanOrEqual(3);
    // ...and the other segments' words are quieter than the chosen one's, and still read.
    const text = getReadableColorFrom(surfaces.track);
    expect(getContrast(surfaces.otherText, surfaces.track)).toBeLessThan(
      getContrast(text, surfaces.track)
    );
    expect(getContrast(surfaces.otherText, surfaces.track)).toBeGreaterThanOrEqual(4.5);
    expect(surfaces.chosenText).toBeUndefined();
  });

  test.each([
    ['dark', SURFACES_DARK],
    ['light', SURFACES_LIGHT],
  ])('on a %s theme with named surfaces a chosen intent edges and words the segment so it reads', (_name, theme) => {
    const surfaces = getSegmentedControlSurfaces(theme, 'info')!;

    expect(getContrast(surfaces.thumbEdge, surfaces.track)).toBeGreaterThanOrEqual(3);
    expect(getContrast(surfaces.chosenText!, surfaces.thumb)).toBeGreaterThanOrEqual(4.5);
    // In the intent's hue, not grey.
    for (const color of [surfaces.thumbEdge, surfaces.chosenText!]) {
      const { red, blue } = parseToRgb(color);
      expect(blue - red).toBeGreaterThan(40);
    }
  });

  test("the theme's secondary grey says the other segments' words where it reads", () => {
    expect(
      getSegmentedControlSurfaces({ ...SURFACES_DARK, text: { secondary: '#a6a6af' } })!.otherText
    ).toBe('#a6a6af');
  });

  test('a theme with named surfaces draws the thumb with its edge; the default draws it unedged', () => {
    const renderOn = (theme: Partial<IReqoreTheme>) =>
      render(
        <ReqoreUIProvider theme={theme}>
          <ReqoreLayoutContent>
            <ReqoreContent>
              <ReqoreSegmentedControl items={defaultItems} value='week' />
            </ReqoreContent>
          </ReqoreLayoutContent>
        </ReqoreUIProvider>
      );
    const thumbStyle = () =>
      getComputedStyle(document.querySelector('.reqore-segmented-control-indicator')!);

    const named = renderOn({
      main: '#121212',
      panel: { main: '#141417', border: '#2d2d33' },
      buttons: { main: '#1c1c20' },
    });
    expect(thumbStyle().borderTopStyle).toBe('solid');
    named.unmount();

    renderOn({ main: '#121212' });
    expect(thumbStyle().borderTopStyle).not.toBe('solid');
  });
});

describe('an overflow label worded from the folded items', () => {
  const nameTheFolded = (folded: { value?: string; label?: string | number }[]) =>
    folded.length > 1 ? `${folded[0].label} +${folded.length - 1}` : String(folded[0]?.label ?? '');

  const shownItems = () =>
    Array.from(document.querySelectorAll('.reqore-segmented-control-item')).filter(
      (item) => !item.classList.contains('reqore-segmented-control-more')
    );

  /** Draws the control at the widest width that folds part of it (some segments shown, some folded). */
  const renderPartlyFolded = (props: Record<string, unknown>) => {
    for (let width = 400; width >= 100; width -= 10) {
      const { unmount } = renderControl({ ...props, _testWidth: width });
      if (document.querySelector('.reqore-segmented-control-more') && shownItems().length) {
        return;
      }
      unmount();
    }
    throw new Error('no width folds part of the control');
  };

  test('names the segments folded into it, never a bare "More"', () => {
    const overflowLabel = vi.fn(nameTheFolded);
    renderPartlyFolded({ value: 'day', overflowLabel });

    const more = document.querySelector('.reqore-segmented-control-more')!;
    const folded = defaultItems.slice(shownItems().length);
    expect(more.textContent).toContain(nameTheFolded(folded));
    expect(more.textContent).not.toContain('More');
    // given the folded items themselves
    const lastFolded = overflowLabel.mock.calls.at(-1)![0];
    expect(lastFolded.map((item) => item.value)).toEqual(
      folded.map((item) => item.value)
    );
  });

  test('keeps the chosen segment on screen and names the others', () => {
    renderPartlyFolded({ value: 'year', overflowLabel: nameTheFolded });

    expect(shownItems().some((item) => item.textContent?.includes('Year'))).toBe(true);
    const more = document.querySelector('.reqore-segmented-control-more')!;
    expect(more.textContent).not.toContain('Year');
  });

  test('shortens the label to how many it holds when it does not fit in full', () => {
    // a label far too long for any row: the fold falls back to its count
    renderPartlyFolded({
      value: 'day',
      overflowLabel: (folded: { label?: string | number }[]) =>
        `${folded.map((item) => item.label).join(' and ')} ${'and more '.repeat(20)}`,
    });

    const more = document.querySelector('.reqore-segmented-control-more')!;
    const folded = defaultItems.length - shownItems().length;
    // the button draws its label more than once (for its bold width)
    expect(more.textContent).toMatch(new RegExp(`^(\\+${folded})+$`));
  });

  test('keeps the string form', () => {
    renderPartlyFolded({ value: 'day', overflowLabel: 'Plus' });

    expect(document.querySelector('.reqore-segmented-control-more')!.textContent).toContain('Plus');
  });
});
