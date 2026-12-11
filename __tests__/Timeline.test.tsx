import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import {
  ReqoreContent,
  ReqoreLayoutContent,
  ReqoreTimeline,
  ReqoreUIProvider,
} from '../src';

test('Renders <Timeline /> with items properly', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTimeline
            items={[
              { title: 'First', content: 'First content' },
              { title: 'Second', content: 'Second content' },
              { title: 'Third', content: 'Third content' },
            ]}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-timeline').length).toBe(1);
  expect(document.querySelectorAll('.reqore-timeline-item').length).toBe(3);
});

test('Renders <Timeline /> with icons properly', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTimeline
            items={[
              { title: 'First', icon: 'StarLine' },
              { title: 'Second', icon: 'HeartLine' },
            ]}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-icon').length).toBe(2);
});

test('Renders <Timeline /> with title and content using ReqoreSpan and ReqoreP', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTimeline
            items={[{ title: 'My Title', content: 'My Content' }]}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(screen.getByText('My Title')).toBeTruthy();
  expect(screen.getByText('My Content')).toBeTruthy();
  expect(document.querySelectorAll('.reqore-timeline-title').length).toBe(1);
  expect(document.querySelectorAll('.reqore-timeline-content').length).toBe(1);
});

test('Renders <Timeline /> with timestamp', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTimeline
            items={[{ title: 'Event', timestamp: 'Jan 1, 2024' }]}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(screen.getByText('Jan 1, 2024')).toBeTruthy();
  expect(document.querySelectorAll('.reqore-timeline-timestamp').length).toBe(1);
});

test('Renders <Timeline /> with relative time via TimeAgo', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTimeline
            items={[
              {
                title: 'Recent event',
                timestamp: Date.now() - 1000 * 60 * 5,
                relativeTime: true,
              },
            ]}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-timeline-timestamp').length).toBe(1);
  // TimeAgo should render something like "5 minutes ago"
  const timestamp = document.querySelector('.reqore-timeline-timestamp');
  expect(timestamp?.textContent).toBeTruthy();
});

test('Renders <Timeline /> with different sizes', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTimeline
            size="small"
            items={[{ title: 'Small timeline item' }]}
          />
          <ReqoreTimeline
            size="big"
            items={[{ title: 'Big timeline item' }]}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-timeline').length).toBe(2);
});

test('Renders <Timeline /> with intent', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTimeline
            intent="success"
            items={[
              { title: 'Success item' },
              { title: 'Another item' },
            ]}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-timeline-item').length).toBe(2);
});

test('Renders <Timeline /> with item-level intents', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTimeline
            items={[
              { title: 'Info', intent: 'info' },
              { title: 'Success', intent: 'success' },
              { title: 'Warning', intent: 'warning' },
              { title: 'Danger', intent: 'danger' },
            ]}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-timeline-item').length).toBe(4);
});

test('Handles onClick on timeline items', () => {
  const onClick = vi.fn();
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTimeline
            items={[{ title: 'Clickable', onClick }]}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  fireEvent.click(document.querySelector('.reqore-timeline-item')!);
  expect(onClick).toHaveBeenCalledTimes(1);
});

test('Does not call onClick when item is disabled', () => {
  const onClick = vi.fn();
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTimeline
            items={[{ title: 'Disabled', onClick, disabled: true }]}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  fireEvent.click(document.querySelector('.reqore-timeline-item')!);
  expect(onClick).not.toHaveBeenCalled();
});

test('Handles keyboard interaction on clickable items', () => {
  const onClick = vi.fn();
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTimeline
            items={[{ title: 'Clickable', onClick }]}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  const item = document.querySelector('.reqore-timeline-item')!;
  fireEvent.keyDown(item, { key: 'Enter' });
  expect(onClick).toHaveBeenCalledTimes(1);

  fireEvent.keyDown(item, { key: ' ' });
  expect(onClick).toHaveBeenCalledTimes(2);
});

test('Renders <Timeline /> with fluid prop', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTimeline
            fluid
            items={[{ title: 'Fluid item' }]}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-timeline').length).toBe(1);
});

test('Renders <Timeline /> with single item (no trailing line)', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTimeline
            items={[{ title: 'Only item' }]}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-timeline-item').length).toBe(1);
});

test('Renders <Timeline /> without icons (uses dots)', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTimeline
            items={[
              { title: 'No icon 1' },
              { title: 'No icon 2' },
            ]}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-icon').length).toBe(0);
  expect(document.querySelectorAll('.reqore-timeline-item').length).toBe(2);
});

test('Renders <Timeline /> with badges on items', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTimeline
            items={[
              { title: 'With string badge', badge: 'v1.0' },
              { title: 'With number badge', badge: 42 },
              { title: 'With multiple badges', badge: ['A', 'B'] },
            ]}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  // 1 + 1 + 2 = 4 badges total
  expect(document.querySelectorAll('.reqore-timeline-badge').length).toBe(4);
});

test('Renders <Timeline /> with collapsible items', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTimeline
            items={[
              {
                title: 'Collapsible expanded',
                content: 'Visible content',
                collapsible: true,
              },
              {
                title: 'Collapsible collapsed',
                content: 'Hidden content',
                collapsible: true,
                isCollapsed: true,
              },
              {
                title: 'Not collapsible',
                content: 'Always visible',
              },
            ]}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  // Collapse toggle icons should be present for collapsible items
  expect(document.querySelectorAll('.reqore-timeline-collapse').length).toBe(2);
});

test('Toggling collapse on a collapsible item', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTimeline
            items={[
              {
                title: 'Toggle me',
                content: 'Some content',
                collapsible: true,
              },
            ]}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  const collapseButton = document.querySelector('.reqore-timeline-collapse')!;
  expect(collapseButton).toBeTruthy();

  // Click to collapse
  fireEvent.click(collapseButton);

  // Click again to expand
  fireEvent.click(collapseButton);

  // Item should still be there
  expect(document.querySelectorAll('.reqore-timeline-item').length).toBe(1);
});

test('Controlled collapse: reads collapsed state from collapsedState prop', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTimeline
            collapsedState={{ 0: true, 1: false }}
            items={[
              { title: 'Item 0', content: 'Content 0', collapsible: true },
              { title: 'Item 1', content: 'Content 1', collapsible: true },
            ]}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  // Both collapse icons should render
  expect(document.querySelectorAll('.reqore-timeline-collapse').length).toBe(2);
});

test('Controlled collapse: onCollapseChange fires with correct args when toggled', () => {
  const onCollapseChange = vi.fn();
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTimeline
            collapsedState={{ 0: false }}
            onCollapseChange={onCollapseChange}
            items={[
              { title: 'Item 0', content: 'Content 0', collapsible: true },
            ]}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  fireEvent.click(document.querySelector('.reqore-timeline-collapse')!);
  expect(onCollapseChange).toHaveBeenCalledWith(0, true);
});

test('Controlled collapse: onCollapseChange fires with false when already collapsed', () => {
  const onCollapseChange = vi.fn();
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTimeline
            collapsedState={{ 0: true }}
            onCollapseChange={onCollapseChange}
            items={[
              { title: 'Item 0', content: 'Content 0', collapsible: true },
            ]}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  fireEvent.click(document.querySelector('.reqore-timeline-collapse')!);
  expect(onCollapseChange).toHaveBeenCalledWith(0, false);
});

test('Controlled collapse: items not in collapsedState map fall back to isCollapsed prop', () => {
  const onCollapseChange = vi.fn();
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTimeline
            collapsedState={{}}
            onCollapseChange={onCollapseChange}
            items={[
              { title: 'Item 0', content: 'Content 0', collapsible: true, isCollapsed: true },
            ]}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  // Item is collapsed via isCollapsed fallback; clicking should call onCollapseChange with false
  fireEvent.click(document.querySelector('.reqore-timeline-collapse')!);
  expect(onCollapseChange).toHaveBeenCalledWith(0, false);
});

test('Uncontrolled collapse: onCollapseChange fires when internal state changes', () => {
  const onCollapseChange = vi.fn();
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTimeline
            onCollapseChange={onCollapseChange}
            items={[
              { title: 'Item 0', content: 'Content 0', collapsible: true },
            ]}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  fireEvent.click(document.querySelector('.reqore-timeline-collapse')!);
  expect(onCollapseChange).toHaveBeenCalledWith(0, true);

  fireEvent.click(document.querySelector('.reqore-timeline-collapse')!);
  expect(onCollapseChange).toHaveBeenCalledWith(0, false);
});

test('Renders <Timeline /> title-only items with connecting lines', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTimeline
            items={[
              { title: 'First', icon: 'FlagLine' },
              { title: 'Second', icon: 'RocketLine' },
              { title: 'Third', icon: 'TrophyLine' },
            ]}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-timeline-item').length).toBe(3);
  expect(document.querySelectorAll('.reqore-icon').length).toBe(3);
});

test('Collapsed range: folds items behind an "N hidden" marker until expanded', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTimeline
            items={[
              { title: 'Head', content: 'Head content' },
              {
                collapsedItems: [
                  { title: 'Hidden A', content: 'A content' },
                  { title: 'Hidden B', content: 'B content' },
                ],
              },
              { title: 'Tail', content: 'Tail content' },
            ]}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  // The fold marker shows "2 hidden"; the hidden items are not rendered yet.
  const run = document.querySelector('.reqore-timeline-collapsed-run')!;
  expect(run).toBeTruthy();
  expect(screen.getByText('2 hidden')).toBeTruthy();
  expect(screen.queryByText('Hidden A')).toBeNull();
  expect(screen.queryByText('Hidden B')).toBeNull();
  // Head + Tail + the run marker = 3 timeline items.
  expect(document.querySelectorAll('.reqore-timeline-item').length).toBe(3);

  // Expanding the run reveals the hidden items inline.
  fireEvent.click(run);
  expect(screen.getByText('Hidden A')).toBeTruthy();
  expect(screen.getByText('Hidden B')).toBeTruthy();
  // Now shows a "Hide" control to re-fold.
  expect(screen.getByText('Hide')).toBeTruthy();

  // Re-folding hides them again.
  fireEvent.click(document.querySelector('.reqore-timeline-collapsed-run')!);
  expect(screen.queryByText('Hidden A')).toBeNull();
});

test('Collapsed range: custom label, defaultExpanded and onRangeToggle', () => {
  const onRangeToggle = vi.fn();
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTimeline
            onRangeToggle={onRangeToggle}
            items={[
              {
                label: '3 read-only builds',
                defaultExpanded: true,
                collapsedItems: [
                  { title: 'Build 3' },
                  { title: 'Build 2' },
                  { title: 'Build 1' },
                ],
              },
            ]}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  // defaultExpanded → the items render immediately and the control reads "Hide".
  expect(screen.getByText('Build 2')).toBeTruthy();
  expect(screen.getByText('Hide')).toBeTruthy();

  // Re-folding fires onRangeToggle(index, false) and shows the custom label.
  fireEvent.click(document.querySelector('.reqore-timeline-collapsed-run')!);
  expect(onRangeToggle).toHaveBeenCalledWith(0, false);
  expect(screen.getByText('3 read-only builds')).toBeTruthy();
  expect(screen.queryByText('Build 2')).toBeNull();
});

/* ------------------------------------------------------------------------------------------------
 * highlighted / pending
 * ---------------------------------------------------------------------------------------------- */

const renderTimeline = (props: Partial<React.ComponentProps<typeof ReqoreTimeline>>) =>
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTimeline
            items={[
              { title: 'Order received', icon: 'CheckLine', intent: 'success' },
              { title: 'Payment capture', icon: 'PauseLine', intent: 'warning', highlighted: true },
              { title: 'Carrier booked', pending: true },
              { title: 'Customer notified' },
            ]}
            {...props}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

const items = () => Array.from(document.querySelectorAll('.reqore-timeline-item')) as HTMLElement[];
const marker = (item: HTMLElement) => item.querySelector('.reqore-timeline-marker') as HTMLElement;
const title = (item: HTMLElement) => item.querySelector('.reqore-timeline-title') as HTMLElement;

test('A highlighted item is the current step: a haloed marker and a bolder title', () => {
  renderTimeline({});

  const [plain, highlighted] = items();

  expect(highlighted.getAttribute('aria-current')).toBe('step');
  expect(highlighted.classList.contains('reqore-timeline-item-highlighted')).toBe(true);
  expect(plain.hasAttribute('aria-current')).toBe(false);

  // The halo is a ring of the item's colour (warning) round the marker.
  expect(getComputedStyle(marker(highlighted)).boxShadow).toMatch(/^0 0 0 4px rgba\(/);
  expect(getComputedStyle(marker(plain)).boxShadow).toBe('');

  expect(title(highlighted).style.fontWeight).toBe('700');
  expect(title(plain).style.fontWeight).toBe('500');
});

test('A highlighted item without an intent takes a neutral halo, sized by the timeline', () => {
  renderTimeline({
    size: 'small',
    items: [{ title: 'One' }, { title: 'Two', highlighted: true }],
  });

  expect(getComputedStyle(marker(items()[1])).boxShadow).toMatch(/^0 0 0 3px rgba\(/);
});

test('A pending item shows a spinning loader in place of its icon or dot', () => {
  renderTimeline({});

  const pending = items()[2];

  expect(pending.getAttribute('aria-busy')).toBe('true');
  expect(pending.classList.contains('reqore-timeline-item-pending')).toBe(true);

  const loader = marker(pending).querySelector('.reqore-timeline-pending-icon') as HTMLElement;

  expect(loader).toBeTruthy();
  expect(getComputedStyle(loader).animation).toContain('1s linear infinite');
  // No dot behind it, and no other item is busy.
  expect(marker(pending).children).toHaveLength(1);
  expect(items().filter((item) => item.hasAttribute('aria-busy'))).toHaveLength(1);
});

test('A pending item replaces its own icon, in its colour', () => {
  renderTimeline({
    items: [{ title: 'Carrier booked', icon: 'TruckLine', intent: 'info', pending: true }],
  });

  const pending = marker(items()[0]);

  expect(pending.querySelectorAll('.reqore-icon')).toHaveLength(1);
  expect(pending.querySelector('.reqore-timeline-pending-icon')).toBeTruthy();
});

test('Highlighted and pending work on a horizontal timeline', () => {
  renderTimeline({ direction: 'horizontal', responsive: false });

  expect(document.querySelector('.reqore-timeline-horizontal')).toBeTruthy();
  expect(items()[1].getAttribute('aria-current')).toBe('step');
  expect(items()[2].querySelector('.reqore-timeline-pending-icon')).toBeTruthy();
});

/**
 * `narrowLayout='under'`: in a box narrower than 480px the body goes under the marker and the
 * title, from just past the line down the marker's middle, and the line still joins the markers.
 * The box measured is the timeline's own, so the observer reports its width.
 */
class TimelineResizeObserver {
  static width = 360;
  readonly disconnect = vi.fn();
  constructor(readonly callback: ResizeObserverCallback) {}
  observe(target: Element) {
    this.callback(
      [{ target, contentRect: { width: TimelineResizeObserver.width } } as ResizeObserverEntry],
      this as unknown as ResizeObserver
    );
  }
}

const STEPS = [
  { title: 'Connect the accounts', content: 'Two accounts refused the sign-in.', icon: 'Number1' },
  { title: 'Run the import again', content: 'Available once step 1 is finished.', icon: 'Number2' },
] as const;

const renderInABox = (width: number, props: Record<string, unknown>) => {
  const original = globalThis.ResizeObserver;
  TimelineResizeObserver.width = width;
  (globalThis as Record<string, unknown>).ResizeObserver = TimelineResizeObserver;
  try {
    render(
      <ReqoreUIProvider>
        <ReqoreLayoutContent>
          <ReqoreContent>
            <ReqoreTimeline items={[...STEPS]} {...props} />
          </ReqoreContent>
        </ReqoreLayoutContent>
      </ReqoreUIProvider>
    );
  } finally {
    globalThis.ResizeObserver = original;
  }
  return document.querySelector<HTMLElement>('.reqore-timeline')!;
};

test('narrowLayout="under" puts the body under the marker and the title in a narrow box, the line still joining the markers', () => {
  const timeline = renderInABox(360, { narrowLayout: 'under' });

  expect(timeline.getAttribute('data-narrow')).toBe('true');
  const [first] = Array.from(timeline.querySelectorAll<HTMLElement>('.reqore-timeline-item'));
  // the item is a grid of marker | title, and the content wrapper steps aside so its parts are
  // the grid's: the title beside the marker, the body across both columns under them
  expect(window.getComputedStyle(first).display).toBe('grid');
  const content = first.querySelector('.reqore-timeline-heading')!.parentElement!;
  expect(window.getComputedStyle(content).display).toBe('contents');
  // the line is drawn down the marker's middle (26px marker at the default size), measured against
  // the whole item, so it runs past the body to the next marker; the last item has none
  const line = first.querySelector<HTMLElement>('.reqore-timeline-line')!;
  expect(window.getComputedStyle(line).display).not.toBe('none');
  expect(window.getComputedStyle(line).left).toBe('13px');
  expect(window.getComputedStyle(line.parentElement!).position).toBe('static');
  const [, last] = Array.from(timeline.querySelectorAll<HTMLElement>('.reqore-timeline-item'));
  expect(window.getComputedStyle(last.querySelector('.reqore-timeline-line')!).display).toBe('none');
  // the body starts just past the line (13 + 1 + 8), the title beside the marker
  const body = first.querySelector('.reqore-timeline-content')!.closest<HTMLElement>(
    '.reqore-timeline-heading ~ *'
  )!;
  expect(window.getComputedStyle(body).marginLeft).toBe('22px');
  expect(window.getComputedStyle(content.querySelector('.reqore-timeline-heading')!).marginLeft).toBe(
    '0px'
  );
  // the same elements as on a wide box: the body is not remounted when the box crosses the width
  expect(screen.getByText('Two accounts refused the sign-in.')).toBeTruthy();
});

test('narrowLayout="under" keeps the body beside the markers in a wide box, and the default keeps it in a narrow one', () => {
  for (const [width, props] of [
    [640, { narrowLayout: 'under' }],
    [360, {}],
    [360, { narrowLayout: 'beside' }],
    // a horizontal timeline has no body to move
    [360, { narrowLayout: 'under', direction: 'horizontal', responsive: false }],
  ] as const) {
    const timeline = renderInABox(width, props);
    expect(timeline.getAttribute('data-narrow')).toBeNull();
    const [first] = Array.from(timeline.querySelectorAll<HTMLElement>('.reqore-timeline-item'));
    expect(window.getComputedStyle(first).display).not.toBe('grid');
    cleanup();
  }
});

test('A ref given to the timeline still gets its list element when it measures its own box', () => {
  const ref = { current: null as HTMLOListElement | null };
  renderInABox(360, { narrowLayout: 'under', ref });
  expect(ref.current?.classList.contains('reqore-timeline')).toBe(true);
});
