import { cleanup, fireEvent, render } from '@testing-library/react';
import {
  ReqoreContent,
  ReqoreLayoutContent,
  ReqoreSeverityRow,
  ReqoreTag,
  ReqoreUIProvider,
} from '../src';

test('Renders <SeverityRow /> with label', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreSeverityRow label='Critical issue' />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-severity-row').length).toBe(1);
  expect(document.querySelector('.reqore-severity-row-label')!.textContent).toContain(
    'Critical issue'
  );
});

test('Renders <SeverityRow /> with description', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreSeverityRow label='Issue' description='Threshold exceeded' />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelector('.reqore-severity-row-description')!.textContent).toBe(
    'Threshold exceeded'
  );
});

test('Renders <SeverityRow /> with strip by default', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreSeverityRow label='Issue' intent='danger' />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-severity-row-strip').length).toBe(1);
});

test('Hides strip when showStrip is false', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreSeverityRow label='Issue' intent='danger' showStrip={false} />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-severity-row-strip').length).toBe(0);
});

test('Renders <SeverityRow /> with leading content', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreSeverityRow
            label='Issue'
            leading={<ReqoreTag size='tiny' label='Critical' />}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelector('.reqore-severity-row-label')!.textContent).toContain('Critical');
  // With a strip the mark stays on the label's line, grouped with the label so the two never part.
  const group = document.querySelector('.reqore-severity-row-label .reqore-severity-row-leading');
  expect(group!.textContent).toContain('Critical');
  expect(group!.textContent).toContain('Issue');
});

// A long label used to wrap below its own leading mark, leaving the dot alone on a line.
test('Renders <SeverityRow /> leading content in the strip column when there is no strip', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreSeverityRow
            label='Retries-exceeded → page on-call'
            description='May apply'
            showStrip={false}
            leading={<span data-testid='dot'>●</span>}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  const row = document.querySelector('.reqore-severity-row')!;
  expect(row.getAttribute('data-leading-column')).toBe('true');
  // The mark is the row's first cell, beside the body, not inside the label line.
  expect(row.firstElementChild!.classList.contains('reqore-severity-row-leading')).toBe(true);
  expect(row.firstElementChild!.textContent).toBe('●');
  expect(document.querySelector('.reqore-severity-row-label')!.textContent).not.toContain('●');
});

test('Renders <SeverityRow /> with badge (string)', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreSeverityRow label='Issue' badge='3 open' />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelector('.reqore-button-badge')!.textContent).toContain('3 open');
});

test('Renders <SeverityRow /> with badge array', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreSeverityRow
            label='Issue'
            badge={[3, { label: 'mad', intent: 'danger' }]}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-button-badge').length).toBe(2);
});

test('Renders <SeverityRow /> with actions', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreSeverityRow
            label='Issue'
            actions={[{ label: 'Investigate' }, { icon: 'CloseLine' }]}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-severity-row-actions').length).toBe(1);
  expect(document.querySelector('.reqore-severity-row-actions')!.textContent).toContain(
    'Investigate'
  );
});

test('Calls onClick when row is clicked', () => {
  const handleClick = vi.fn();

  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreSeverityRow label='Issue' onClick={handleClick} />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  fireEvent.click(document.querySelector('.reqore-severity-row')!);
  expect(handleClick).toHaveBeenCalledTimes(1);
});

test('Clicking an action does not also fire the row onClick', () => {
  const handleRowClick = vi.fn();
  const handleActionClick = vi.fn();

  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreSeverityRow
            label='Issue'
            onClick={handleRowClick}
            actions={[{ icon: 'ArrowDownSLine', onClick: handleActionClick }]}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  fireEvent.click(document.querySelector('.reqore-severity-row-actions .reqore-button')!);

  // The action runs exactly once and the row underneath it does not run at
  // all. Both firing is what made a caret that toggled the same state as the
  // row look dead: two toggles, no net change.
  expect(handleActionClick).toHaveBeenCalledTimes(1);
  expect(handleRowClick).not.toHaveBeenCalled();
});

test('Clicking an action with no handler of its own does not fire the row onClick', () => {
  const handleRowClick = vi.fn();

  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreSeverityRow label='Issue' onClick={handleRowClick} actions={[{ label: 'Inert' }]} />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  fireEvent.click(document.querySelector('.reqore-severity-row-actions .reqore-button')!);
  expect(handleRowClick).not.toHaveBeenCalled();
});

test('Clicking the row body still fires onClick when actions are present', () => {
  const handleRowClick = vi.fn();

  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreSeverityRow
            label='Issue'
            onClick={handleRowClick}
            actions={[{ label: 'Investigate' }]}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  fireEvent.click(document.querySelector('.reqore-severity-row-body')!);
  expect(handleRowClick).toHaveBeenCalledTimes(1);
});

test('Renders <SeverityRow /> with intents', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreSeverityRow label='Info' intent='info' />
          <ReqoreSeverityRow label='Success' intent='success' />
          <ReqoreSeverityRow label='Warning' intent='warning' />
          <ReqoreSeverityRow label='Danger' intent='danger' />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-severity-row').length).toBe(4);
});

test('Renders <SeverityRow /> with different sizes', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreSeverityRow label='Tiny' size='tiny' />
          <ReqoreSeverityRow label='Small' size='small' />
          <ReqoreSeverityRow label='Normal' size='normal' />
          <ReqoreSeverityRow label='Big' size='big' />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-severity-row').length).toBe(4);
});

test('Renders <SeverityRow /> bordered with flat={false}', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreSeverityRow label='Bordered' intent='warning' flat={false} />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-severity-row').length).toBe(1);
});

test('Renders <SeverityRow /> with rounded={false}', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreSeverityRow label='Square' intent='info' rounded={false} />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-severity-row').length).toBe(1);
});

test('Renders <SeverityRow /> with transparent background', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreSeverityRow label='Transparent' intent='info' transparent />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-severity-row').length).toBe(1);
});

test('Renders <SeverityRow /> with effect/labelEffect/descriptionEffect', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreSeverityRow
            label='With effects'
            description='Has description effect'
            intent='info'
            effect={{
              gradient: {
                colors: { 0: 'info:darken:5', 100: 'transparent' },
              },
            }}
            labelEffect={{ weight: 'bold', uppercase: true }}
            descriptionEffect={{ italic: true }}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-severity-row').length).toBe(1);
  expect(document.querySelectorAll('.reqore-severity-row-description').length).toBe(1);
});

test('Renders <SeverityRow /> disabled', () => {
  const handleClick = vi.fn();

  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreSeverityRow label='Disabled' disabled onClick={handleClick} />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-severity-row').length).toBe(1);
});

test('Does not render description when not provided', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreSeverityRow label='Issue' />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-severity-row-description').length).toBe(0);
});

test('Does not render actions when not provided', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreSeverityRow label='Issue' />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-severity-row-actions').length).toBe(0);
});

test('Renders <SeverityRow /> with wrap=false (single-line ellipsis)', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreSeverityRow
            label='Issue'
            description='Very long description that should ellipsize when wrap is false'
            wrap={false}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-severity-row-description').length).toBe(1);
});

test('Renders <SeverityRow /> with wrap=true by default', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreSeverityRow label='Issue' description='wraps by default' />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-severity-row-description').length).toBe(1);
});

test('Renders <SeverityRow /> with raised effect', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreSeverityRow label='Raised' raised />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-severity-row').length).toBe(1);
});

test('Renders <SeverityRow /> with padded=false', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreSeverityRow label='Unpadded' padded={false} />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-severity-row').length).toBe(1);
});

test('Renders <SeverityRow /> with padded="horizontal"', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreSeverityRow label='Horizontal' padded='horizontal' />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-severity-row').length).toBe(1);
});

test('Renders <SeverityRow /> with padded="vertical"', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreSeverityRow label='Vertical' padded='vertical' />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-severity-row').length).toBe(1);
});

test('Renders <SeverityRow /> with custom paddingSize', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreSeverityRow label='Big size, small padding' size='big' paddingSize='small' />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-severity-row').length).toBe(1);
});

/*
 * Narrow (below 640px of its own container), two or more actions are one menu button.
 */

class RowResizeObserver {
  static width = 400;
  readonly disconnect = vi.fn();
  constructor(readonly callback: ResizeObserverCallback) {}
  observe(target: Element) {
    this.callback(
      [{ target, contentRect: { width: RowResizeObserver.width } } as ResizeObserverEntry],
      this as unknown as ResizeObserver
    );
  }
}

const renderMeasured = (width: number, props: Record<string, unknown>) => {
  const original = globalThis.ResizeObserver;
  RowResizeObserver.width = width;
  (globalThis as Record<string, unknown>).ResizeObserver = RowResizeObserver;
  try {
    render(
      <ReqoreUIProvider>
        <ReqoreLayoutContent>
          <ReqoreContent>
            <ReqoreSeverityRow label='Issue' {...props} />
          </ReqoreContent>
        </ReqoreLayoutContent>
      </ReqoreUIProvider>
    );
  } finally {
    globalThis.ResizeObserver = original;
  }
};

const TWO_ACTIONS = [{ label: 'Investigate' }, { icon: 'CloseLine', tooltip: 'Dismiss' }];

test('Folds two or more actions into one menu button below 640px of its container, with narrowActions="menu"', () => {
  renderMeasured(600, { actions: TWO_ACTIONS, narrowActions: 'menu' });

  const row = document.querySelector('.reqore-severity-row')!;
  expect(row.getAttribute('data-narrow')).toBe('true');
  expect(row.getAttribute('data-actions')).toBe('menu');
  const buttons = row.querySelectorAll('.reqore-severity-row-actions .reqore-button');
  expect(buttons).toHaveLength(1);
  expect(buttons[0].classList.contains('reqore-row-actions-menu-button')).toBe(true);
  expect(buttons[0].getAttribute('aria-label')).toBe('Actions: Issue');
});

test('Keeps a callout\'s actions in sight by default and with narrowActions="stack": side by side above a phone\'s width, stacked at it', () => {
  for (const props of [{}, { narrowActions: 'stack' as const }]) {
    // narrow but wider than a phone: side by side under the label, wrapping where they do not fit (the
    // law of proximity)
    renderMeasured(600, { actions: TWO_ACTIONS, ...props });

    const row = document.querySelector('.reqore-severity-row')!;
    expect(row.getAttribute('data-actions')).toBe('row');
    expect(document.querySelectorAll('.reqore-row-actions-menu-button')).toHaveLength(0);
    expect(row.querySelectorAll('.reqore-severity-row-actions .reqore-button')).toHaveLength(2);
    cleanup();

    // as narrow as a phone (480px, the breakpoint itself): stacked, one to a line
    renderMeasured(480, { actions: TWO_ACTIONS, ...props });
    expect(document.querySelector('.reqore-severity-row')!.getAttribute('data-actions')).toBe(
      'stack'
    );
    cleanup();
  }
});

test('Keeps every action inline in a wide container, and a single one a button when narrow', () => {
  renderMeasured(800, { actions: TWO_ACTIONS });
  expect(document.querySelectorAll('.reqore-row-actions-menu-button')).toHaveLength(0);
  expect(document.querySelectorAll('.reqore-severity-row-actions .reqore-button')).toHaveLength(2);
  cleanup();

  renderMeasured(400, { actions: [{ label: 'Investigate' }] });
  expect(document.querySelectorAll('.reqore-row-actions-menu-button')).toHaveLength(0);
});

test('With narrowActions="menu" in a container wider than a phone, keeps one action a button at the end of the label\'s line (data-actions="end")', () => {
  renderMeasured(600, { actions: [{ label: 'Investigate' }], narrowActions: 'menu' });

  const row = document.querySelector('.reqore-severity-row')!;
  expect(row.getAttribute('data-narrow')).toBe('true');
  expect(row.getAttribute('data-actions')).toBe('end');
  const buttons = row.querySelectorAll('.reqore-severity-row-actions .reqore-button');
  expect(buttons).toHaveLength(1);
  expect(buttons[0].classList.contains('reqore-row-actions-menu-button')).toBe(false);
  expect(buttons[0].textContent).toContain('Investigate');
  cleanup();

  // an icon-only action stays its icon, as at full width and as the menu button is: it is not stacked, so its
  // tooltip is not written out as its label
  renderMeasured(560, {
    actions: [{ icon: 'CloseLine', tooltip: 'Dismiss' }],
    narrowActions: 'menu',
  });
  const iconOnly = document.querySelector('.reqore-severity-row')!;
  expect(iconOnly.getAttribute('data-actions')).toBe('end');
  expect(
    iconOnly.querySelector('.reqore-severity-row-actions .reqore-button')?.textContent
  ).not.toContain('Dismiss');
});

test('With narrowActions="menu" in a container a phone\'s width or narrower, puts one action under the label, written out', () => {
  // as narrow as a phone, the one action is a line of its own (the row's width, checked in the stories): Fitts's law
  renderMeasured(400, {
    actions: [{ icon: 'CloseLine', tooltip: 'Dismiss' }],
    narrowActions: 'menu',
  });

  const row = document.querySelector('.reqore-severity-row')!;
  expect(row.getAttribute('data-narrow')).toBe('true');
  expect(row.getAttribute('data-actions')).toBe('stack');
  expect(row.querySelector('.reqore-severity-row-actions .reqore-button')?.textContent).toContain(
    'Dismiss'
  );
});

test('Keeps one action at the end of the line wider than a phone, under the label on a phone, and as asked with "row"', () => {
  for (const [width, props, expected] of [
    // wider than a phone, under a mouse: at the end of the label's line (a drawer's lone "Open" was a
    // bar the drawer's width under the text), unless the caller asked for 'row'
    [600, {}, 'end'],
    [600, { narrowActions: 'stack' as const }, 'end'],
    [600, { narrowActions: 'row' as const }, 'row'],
    // a phone's width: a line of its own with 'stack', the default
    [400, {}, 'stack'],
    [400, { narrowActions: 'stack' as const }, 'stack'],
    [400, { narrowActions: 'row' as const }, 'row'],
  ] as const) {
    renderMeasured(width, { actions: [{ icon: 'CloseLine', tooltip: 'Dismiss' }], ...props });
    const row = document.querySelector('.reqore-severity-row')!;
    expect(row.getAttribute('data-actions')).toBe(expected);
    cleanup();
  }

  renderMeasured(800, { actions: [{ label: 'Investigate' }], narrowActions: 'menu' });
  const wide = document.querySelector('.reqore-severity-row')!;
  expect(wide.getAttribute('data-narrow')).toBeNull();
  expect(wide.getAttribute('data-actions')).toBeNull();
});

test('Puts one action under the label on a touch screen, where a full-width target helps', () => {
  const matchMedia = window.matchMedia;
  window.matchMedia = ((query: string) =>
    ({ matches: query === '(pointer: coarse)', media: query }) as MediaQueryList) as never;
  try {
    renderMeasured(600, { actions: [{ icon: 'CloseLine', tooltip: 'Dismiss' }] });
    expect(document.querySelector('.reqore-severity-row')!.getAttribute('data-actions')).toBe(
      'row'
    );
  } finally {
    window.matchMedia = matchMedia;
  }
});

test('Stacked, labels an action whose label is empty with its tooltip', () => {
  renderMeasured(400, {
    actions: [{ label: 'Investigate' }, { label: '', icon: 'CloseLine', tooltip: 'Dismiss' }],
  });

  const buttons = document.querySelectorAll('.reqore-severity-row-actions .reqore-button');
  expect(buttons).toHaveLength(2);
  expect(buttons[1].textContent).toContain('Dismiss');
});

test('A row with no strip and no mark keeps the strip column unless stripGutter is false', () => {
  const renderRow = (stripGutter?: boolean) =>
    render(
      <ReqoreUIProvider>
        <ReqoreLayoutContent>
          <ReqoreContent>
            <ReqoreSeverityRow label='Primary source' showStrip={false} stripGutter={stripGutter} />
          </ReqoreContent>
        </ReqoreLayoutContent>
      </ReqoreUIProvider>
    );

  // Default: the empty column stays, so the label lines up with striped rows.
  renderRow();
  const row = document.querySelector('.reqore-severity-row')!;
  expect(row.getAttribute('data-gutter')).toBeNull();
  expect(row.querySelector(':scope > span[aria-hidden]')).not.toBeNull();
  cleanup();

  // stripGutter={false}: no column, the label starts at the padding.
  renderRow(false);
  const flush = document.querySelector('.reqore-severity-row')!;
  expect(flush.getAttribute('data-gutter')).toBe('none');
  expect(flush.querySelector(':scope > span[aria-hidden]')).toBeNull();
  expect(flush.firstElementChild!.className).toContain('reqore-severity-row-body');
});

// Narrow, a long tag beside the label squeezed it into a column of short lines.
test('Narrow, puts a striped row\'s leading tag on a line of its own above the label; wide, keeps it on the label\'s line', () => {
  const leading = <ReqoreTag size='tiny' label='Critical · payment provider unreachable' />;

  renderMeasured(400, { leading });
  const narrow = document.querySelector('.reqore-severity-row')!;
  expect(narrow.getAttribute('data-narrow')).toBe('true');
  const tag = narrow.querySelector('.reqore-severity-row-body > .reqore-severity-row-leading')!;
  expect(tag.textContent).toContain('Critical');
  // a line of the body, before the label's line, and not in it
  expect(tag.nextElementSibling!.classList.contains('reqore-severity-row-label')).toBe(true);
  expect(narrow.querySelector('.reqore-severity-row-label')!.textContent).not.toContain('Critical');
  cleanup();

  renderMeasured(800, { leading });
  const wide = document.querySelector('.reqore-severity-row')!;
  expect(wide.getAttribute('data-narrow')).toBeNull();
  expect(wide.querySelector('.reqore-severity-row-body > .reqore-severity-row-leading')).toBeNull();
  const group = wide.querySelector('.reqore-severity-row-label .reqore-severity-row-leading')!;
  expect(group.textContent).toContain('Critical');
  expect(group.textContent).toContain('Issue');
});
