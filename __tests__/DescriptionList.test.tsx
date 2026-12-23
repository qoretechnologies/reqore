import { cleanup, render } from '@testing-library/react';
import {
  ReqoreContent,
  ReqoreDescriptionList,
  ReqoreLayoutContent,
  ReqoreUIProvider,
} from '../src';

const baseItems = [
  { key: 'created', label: 'Created', content: '5/16/2026, 11:00 PM' },
  { key: 'started', label: 'Started', content: '5/16/2026, 11:00 PM' },
  { key: 'completed', label: 'Completed', content: '5/17/2026, 12:00 AM' },
];

const renderList = (
  props: Partial<React.ComponentProps<typeof ReqoreDescriptionList>> = {}
) =>
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreDescriptionList items={baseItems} {...props} />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

test('renders the root with the .reqore-description-list class hook', () => {
  renderList();
  expect(
    document.querySelectorAll('.reqore-description-list').length
  ).toBeGreaterThanOrEqual(1);
});

test('renders one row per item with the .reqore-description-list-row hook', () => {
  renderList();
  expect(
    document.querySelectorAll('.reqore-description-list-row').length
  ).toBe(baseItems.length);
});

test('renders each label inside .reqore-description-list-label', () => {
  renderList();
  const labels = Array.from(
    document.querySelectorAll('.reqore-description-list-label')
  ).map((el) => el.textContent);
  expect(labels).toEqual(
    expect.arrayContaining(['Created', 'Started', 'Completed'])
  );
});

test('renders each content cell inside .reqore-description-list-content', () => {
  renderList();
  const contents = Array.from(
    document.querySelectorAll('.reqore-description-list-content')
  ).map((el) => el.textContent);
  expect(contents).toEqual(
    expect.arrayContaining(['5/16/2026, 11:00 PM', '5/17/2026, 12:00 AM'])
  );
});

test('reserves the intent-icon gutter on every row when any row has an intent', () => {
  renderList({
    items: [
      ...baseItems,
      {
        key: 'duration',
        label: 'Duration',
        content: '1h',
        intent: 'danger' as const,
      },
    ],
  });
  // When any row carries an intent, every row reserves the icon slot
  // (hidden via visibility on non-intent rows) so the label column
  // stays flush-aligned across the list.
  expect(
    document.querySelectorAll('.reqore-description-list-intent-icon').length
  ).toBe(4);
});

test('omits the intent-icon gutter when no row has an intent', () => {
  renderList();
  expect(
    document.querySelectorAll('.reqore-description-list-intent-icon').length
  ).toBe(0);
});

test('renders a row without a label when label is omitted', () => {
  renderList({
    items: [
      { key: 'a', label: 'With label', content: '1' },
      { key: 'b', content: 'No label' },
    ],
  });
  // Two rows total, but only one label cell.
  expect(
    document.querySelectorAll('.reqore-description-list-row').length
  ).toBe(2);
  expect(
    document.querySelectorAll('.reqore-description-list-label').length
  ).toBe(1);
});

test('forwards the panel label to the wrapping ReqorePanel', () => {
  renderList({ label: 'Lifecycle' });
  // ReqorePanel's label lives outside the description list body —
  // search the whole tree, not just inside the list.
  expect(document.body.textContent).toContain('Lifecycle');
});

test('renders with each intent on the wrapping panel', () => {
  (['info', 'success', 'warning', 'danger', 'pending', 'muted'] as const).forEach(
    (intent) => {
      const { unmount } = renderList({ intent });
      expect(
        document.querySelectorAll('.reqore-description-list').length
      ).toBeGreaterThanOrEqual(1);
      unmount();
    }
  );
});

test('renders with each size without crashing', () => {
  (['tiny', 'small', 'normal', 'big'] as const).forEach((size) => {
    const { unmount } = renderList({ size });
    expect(
      document.querySelectorAll('.reqore-description-list').length
    ).toBeGreaterThanOrEqual(1);
    unmount();
  });
});

test('renders bordered (flat={false}) without crashing', () => {
  renderList({ flat: false });
  expect(
    document.querySelectorAll('.reqore-description-list').length
  ).toBeGreaterThanOrEqual(1);
});

test('renders rounded={false} without crashing', () => {
  renderList({ rounded: false });
  expect(
    document.querySelectorAll('.reqore-description-list').length
  ).toBeGreaterThanOrEqual(1);
});

test('renders transparent without crashing', () => {
  renderList({ transparent: true, flat: true });
  expect(
    document.querySelectorAll('.reqore-description-list').length
  ).toBeGreaterThanOrEqual(1);
});

test('renders raised without crashing', () => {
  renderList({ raised: true, flat: true });
  expect(
    document.querySelectorAll('.reqore-description-list').length
  ).toBeGreaterThanOrEqual(1);
});

test('honours customTheme on the wrapping panel', () => {
  renderList({ customTheme: { main: '#1c1c2b' } });
  expect(
    document.querySelectorAll('.reqore-description-list').length
  ).toBeGreaterThanOrEqual(1);
});

test('renders content effects', () => {
  renderList({
    contentEffect: {
      gradient: {
        colors: { 0: '#222', 100: '#0d0d0d' },
      },
    },
  });
  expect(
    document.querySelectorAll('.reqore-description-list').length
  ).toBeGreaterThanOrEqual(1);
});

test('renders an empty list when items is empty', () => {
  renderList({ items: [] });
  expect(
    document.querySelectorAll('.reqore-description-list-row').length
  ).toBe(0);
});

test('renders panel badge when supplied', () => {
  renderList({ label: 'Lifecycle', badge: { label: '4 events' } });
  expect(document.body.textContent).toContain('4 events');
});

test('per-row uppercaseLabel overrides the component default', () => {
  renderList({
    uppercaseLabels: false,
    items: [
      { key: 'a', label: 'Plain label', content: '1' },
      {
        key: 'b',
        label: 'Eyebrow label',
        content: '2',
        uppercaseLabel: true,
      },
    ],
  });
  // The component renders two label cells; the test guards that the
  // override codepath runs without crashing. Visual styling is the
  // CSS layer's responsibility.
  expect(
    document.querySelectorAll('.reqore-description-list-label').length
  ).toBe(2);
});

/**
 * One label column for the list, a label on its value's first line, and the label above its value in a
 * narrow box. The box measured is the list's own, so the observer reports its width.
 */
describe('the label column', () => {
  class ListResizeObserver {
    static width = 320;
    readonly disconnect = vi.fn();
    constructor(readonly callback: ResizeObserverCallback) {}
    observe(target: Element) {
      this.callback(
        [{ target, contentRect: { width: ListResizeObserver.width } } as ResizeObserverEntry],
        this as unknown as ResizeObserver
      );
    }
  }

  const renderInABox = (
    width: number,
    props: Partial<React.ComponentProps<typeof ReqoreDescriptionList>> = {}
  ) => {
    const original = globalThis.ResizeObserver;
    ListResizeObserver.width = width;
    (globalThis as Record<string, unknown>).ResizeObserver = ListResizeObserver;
    try {
      renderList(props);
    } finally {
      globalThis.ResizeObserver = original;
    }
    return document.querySelector<HTMLElement>('.reqore-description-list-body')!;
  };

  // the columns the list draws, written with a space after each comma (the styles are stored without)
  const columns = (element: Element) =>
    window.getComputedStyle(element).gridTemplateColumns.replace(/,\s*/g, ', ');

  afterEach(() => cleanup());

  test('is a <dl>: a <dt> for each label and a <dd> for each value, a row without a label its value alone', () => {
    renderList({
      items: [...baseItems, { key: 'note', content: 'Read only.' }],
    });
    const list = document.querySelector('.reqore-description-list-body')!;
    expect(list.tagName).toBe('DL');
    expect(list.querySelectorAll('dt')).toHaveLength(3);
    expect(list.querySelectorAll('dd')).toHaveLength(4);
    // a <dt> and its <dd> are grouped in one row
    for (const row of Array.from(list.querySelectorAll('.reqore-description-list-row'))) {
      expect(row.parentElement).toBe(list);
      expect(row.lastElementChild!.tagName).toBe('DD');
    }
    // the value of a row without a label takes the row's whole width
    const note = list.querySelector('[data-key="note"] dd')!;
    expect(window.getComputedStyle(note).gridColumn).toBe('1 / -1');
  });

  test('is one grid: the list names the label column once and every row takes its columns', () => {
    renderList({ labelWidth: 'minmax(min(140px, 35%), max-content)' });
    const list = document.querySelector('.reqore-description-list-body')!;
    expect(window.getComputedStyle(list).display).toBe('grid');
    expect(columns(list)).toBe(
      'var(--reqore-description-list-label-column, minmax(min(140px, 35%), max-content)) minmax(0, 1fr)'
    );
    const row = list.querySelector('.reqore-description-list-row')!;
    expect(columns(row)).toBe('subgrid');
    expect(window.getComputedStyle(row).gridColumn).toBe('1 / -1');
  });

  test("labelWidth 'auto' is the widest label, the 160px default otherwise", () => {
    renderList({ labelWidth: 'auto' });
    expect(columns(document.querySelector('.reqore-description-list-body')!)).toBe(
      'var(--reqore-description-list-label-column, max-content) minmax(0, 1fr)'
    );
    cleanup();
    renderList();
    expect(columns(document.querySelector('.reqore-description-list-body')!)).toBe(
      'var(--reqore-description-list-label-column, 160px) minmax(0, 1fr)'
    );
  });

  test("verticalAlign='start' puts each label on its value's first line; the default centres it", () => {
    renderList({ verticalAlign: 'start' });
    const row = document.querySelector('.reqore-description-list-row')!;
    expect(window.getComputedStyle(row).alignItems).toBe('start');
    expect(window.getComputedStyle(row.querySelector('dt')!).alignItems).toBe('flex-start');
    expect(window.getComputedStyle(row.querySelector('dd')!).alignItems).toBe('flex-start');
    cleanup();
    renderList();
    const centred = document.querySelector('.reqore-description-list-row')!;
    expect(window.getComputedStyle(centred).alignItems).toBe('center');
    expect(window.getComputedStyle(centred.querySelector('dt')!).alignItems).toBe('center');
  });

  test('stackBelow: in a box at or below it, each label goes above its value in one column', () => {
    const list = renderInABox(320, { stackBelow: 400 });
    expect(list.getAttribute('data-stacked')).toBe('true');
    expect(columns(list)).toBe('minmax(0, 1fr)');
    // a row holds its label and its value in one column, the value on the line under the label
    const row = list.querySelector('.reqore-description-list-row')!;
    expect(columns(row)).toBe('subgrid');
    expect(row.firstElementChild!.tagName).toBe('DT');
  });

  test('stackBelow: a wider box keeps the label beside its value, and a list without it never stacks', () => {
    for (const [width, props] of [
      [640, { stackBelow: 400 }],
      [320, {}],
    ] as const) {
      const list = renderInABox(width, props);
      expect(list.getAttribute('data-stacked')).toBeNull();
      expect(columns(list)).toContain('minmax(0, 1fr)');
      expect(columns(list)).toContain('var(--reqore-description-list-label-column');
      cleanup();
    }
  });

  test('stackBelow: a label over its value is quieter than it, and one beside it is not', () => {
    const labelOpacity = (width: number) => {
      const list = renderInABox(width, { stackBelow: 400, uppercaseLabels: false });
      const opacity = getComputedStyle(list.querySelector('dt')!.lastElementChild!).opacity;
      cleanup();

      return opacity;
    };

    expect(labelOpacity(320)).toBe('0.7');
    expect(labelOpacity(640)).not.toBe('0.7');
  });
});
