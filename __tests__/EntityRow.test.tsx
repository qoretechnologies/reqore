import { act, cleanup, fireEvent, render } from '@testing-library/react';
import {
  ReqoreContent,
  ReqoreEntityRow,
  ReqoreLayoutContent,
  ReqoreUIProvider,
} from '../src';

test('Renders <EntityRow /> with label', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreEntityRow label='Process Incoming Order' />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-entity-row').length).toBe(1);
  expect(document.querySelector('.reqore-entity-row-label')!.textContent).toContain(
    'Process Incoming Order'
  );
});

test('Renders <EntityRow /> with description and metadata', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreEntityRow
            label='Process Incoming Order'
            description='Routes Shopify orders'
            metadata='Last run: success · just now'
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelector('.reqore-entity-row-description')!.textContent).toBe(
    'Routes Shopify orders'
  );
  expect(document.querySelector('.reqore-entity-row-metadata')!.textContent).toBe(
    'Last run: success · just now'
  );
});

test('Renders <EntityRow /> with icon tile', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreEntityRow label='Issue' icon='PlayCircleLine' />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-entity-row-icon-tile').length).toBe(1);
});

test('Does not render icon tile without icon or image', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreEntityRow label='Title only' />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-entity-row-icon-tile').length).toBe(0);
});

test('Renders <EntityRow /> with badge (object)', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreEntityRow
            label='Reconcile Payments'
            badge={{ label: 'Failed', intent: 'danger' }}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelector('.reqore-entity-row-label')!.textContent).toContain('Failed');
});

test('Renders <EntityRow /> with badge array', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreEntityRow
            label='Process Order'
            badge={['v2', { label: 'on-demand', intent: 'info' }]}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-button-badge').length).toBe(2);
});

test('Renders <EntityRow /> with actions', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreEntityRow label='Job' actions={[{ label: 'Run' }]} />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-entity-row-actions').length).toBe(1);
  expect(document.querySelector('.reqore-entity-row-actions')!.textContent).toContain('Run');
});

test('Calls onClick when row is clicked', () => {
  const handleClick = vi.fn();

  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreEntityRow label='Job' onClick={handleClick} />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  fireEvent.click(document.querySelector('.reqore-entity-row')!);
  expect(handleClick).toHaveBeenCalledTimes(1);
});

test('Renders <EntityRow /> with intents', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreEntityRow label='Info' icon='InformationLine' intent='info' />
          <ReqoreEntityRow label='Success' icon='CheckLine' intent='success' />
          <ReqoreEntityRow label='Warning' icon='AlertLine' intent='warning' />
          <ReqoreEntityRow label='Danger' icon='ErrorWarningLine' intent='danger' />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-entity-row').length).toBe(4);
});

test('Renders <EntityRow /> with different sizes', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreEntityRow label='Tiny' size='tiny' />
          <ReqoreEntityRow label='Small' size='small' />
          <ReqoreEntityRow label='Normal' size='normal' />
          <ReqoreEntityRow label='Big' size='big' />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-entity-row').length).toBe(4);
});

test('Renders <EntityRow /> bordered with flat={false}', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreEntityRow label='Bordered' intent='info' flat={false} />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-entity-row').length).toBe(1);
});

test('Renders <EntityRow /> with rounded={false}', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreEntityRow label='Square' intent='success' rounded={false} />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-entity-row').length).toBe(1);
});

test('Renders <EntityRow /> with transparent background', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreEntityRow label='Transparent' intent='info' transparent />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-entity-row').length).toBe(1);
});

test('Renders <EntityRow /> with effect / labelEffect / descriptionEffect / metadataEffect', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreEntityRow
            label='With effects'
            description='Description'
            metadata='Metadata'
            icon='SparklingLine'
            intent='info'
            effect={{
              gradient: {
                colors: { 0: 'info:darken:5', 100: 'transparent' },
              },
            }}
            labelEffect={{ weight: 'bold', uppercase: true }}
            descriptionEffect={{ italic: true }}
            metadataEffect={{ uppercase: true }}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-entity-row').length).toBe(1);
  expect(document.querySelectorAll('.reqore-entity-row-description').length).toBe(1);
  expect(document.querySelectorAll('.reqore-entity-row-metadata').length).toBe(1);
});

test('Renders <EntityRow /> with iconImage', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreEntityRow label='Stripe' iconImage='https://stripe.com/img/v3/home/social.png' />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-entity-row-icon-tile').length).toBe(1);
});

test('Does not render description/metadata when not provided', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreEntityRow label='Title' />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-entity-row-description').length).toBe(0);
  expect(document.querySelectorAll('.reqore-entity-row-metadata').length).toBe(0);
});

test('Renders <EntityRow /> with wrap=false (single-line ellipsis)', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreEntityRow
            label='Title'
            description='Very long description that should ellipsize when wrap is false'
            metadata='Long metadata too'
            wrap={false}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-entity-row-description').length).toBe(1);
  expect(document.querySelectorAll('.reqore-entity-row-metadata').length).toBe(1);
});

test('Renders <EntityRow /> with wrap=true by default', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreEntityRow label='Title' description='wraps by default' />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-entity-row-description').length).toBe(1);
});

test('Hides the icon tile by default when transparent', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreEntityRow label='Transparent' icon='PlayCircleLine' transparent />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  // No tinted tile in transparent mode by default
  expect(document.querySelectorAll('.reqore-entity-row-icon-tile').length).toBe(0);
  // Bare icon is still rendered
  expect(document.querySelectorAll('.reqore-entity-row-icon').length).toBe(1);
});

test('Shows the icon tile on a transparent row when iconHasBackground={true}', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreEntityRow
            label='Transparent + tile'
            icon='PlayCircleLine'
            transparent
            iconHasBackground
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-entity-row-icon-tile').length).toBe(1);
});

test('Renders <EntityRow /> with iconHasBackground=false (bare icon, no tile)', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreEntityRow label='Bare' icon='PlayCircleLine' iconHasBackground={false} />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-entity-row-icon-tile').length).toBe(0);
  expect(document.querySelectorAll('.reqore-entity-row-icon').length).toBe(1);
});

test('Renders <EntityRow /> with padded=false', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreEntityRow label='Unpadded' padded={false} />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-entity-row').length).toBe(1);
});

test('Renders <EntityRow /> with padded="horizontal"', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreEntityRow label='Horizontal only' padded='horizontal' />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-entity-row').length).toBe(1);
});

test('Renders <EntityRow /> with padded="vertical"', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreEntityRow label='Vertical only' padded='vertical' />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-entity-row').length).toBe(1);
});

test('Renders <EntityRow /> with custom paddingSize', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreEntityRow label='Big content, small padding' size='big' paddingSize='small' />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-entity-row').length).toBe(1);
});

test('Renders <EntityRow /> with iconHasBackground=true by default (tile shown)', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreEntityRow label='Tiled' icon='PlayCircleLine' />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-entity-row-icon-tile').length).toBe(1);
});

test('Renders <EntityRow /> with raised effect', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreEntityRow label='Raised' raised />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-entity-row').length).toBe(1);
});

test('Renders an action with sub-actions as an overflow menu, not a button', () => {
  const onRowClick = vi.fn();
  const onShowInChat = vi.fn();

  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreEntityRow
            label='order-sync:1.0'
            onClick={onRowClick}
            actions={[
              {
                icon: 'More2Line',
                actions: [
                  { label: 'Show in chat', onClick: onShowInChat },
                  { label: 'Hidden entry', show: false },
                ],
              },
            ]}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  // closed menu: the items do not exist yet
  expect(document.querySelectorAll('.reqore-menu-item').length).toBe(0);

  fireEvent.click(document.querySelector('.reqore-entity-row-actions .reqore-button')!);

  // `show: false` entries are dropped, so only the one item is offered
  const items = document.querySelectorAll('.reqore-menu-item');
  expect(items.length).toBe(1);
  expect(items[0].textContent).toContain('Show in chat');

  // opening the menu must not also trigger the (clickable) row
  expect(onRowClick).not.toHaveBeenCalled();

  fireEvent.click(items[0]);
  expect(onShowInChat).toHaveBeenCalledTimes(1);
});

/*
 * An action lives INSIDE a row that is commonly clickable itself, so without a
 * guard both handlers run. Where the two do the same thing — the "row and its
 * caret toggle one disclosure" shape — they cancel and the action reads as dead.
 * Matches ReqoreSeverityRow.
 */

const renderRowWithActions = (props: Record<string, unknown>) =>
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreEntityRow label='Process Incoming Order' {...props} />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

const firstActionButton = () =>
  document.querySelector('.reqore-entity-row-actions .reqore-button') as HTMLElement;

test('Clicking an action does not also fire the row onClick', () => {
  const handleRowClick = vi.fn();
  const handleActionClick = vi.fn();

  renderRowWithActions({
    onClick: handleRowClick,
    actions: [{ icon: 'ArrowDownSLine', onClick: handleActionClick }],
  });

  fireEvent.click(firstActionButton());

  // The action runs exactly once and the row underneath does not run at all.
  expect(handleActionClick).toHaveBeenCalledTimes(1);
  expect(handleRowClick).not.toHaveBeenCalled();
});

test('Clicking an action with no handler of its own does not fire the row onClick', () => {
  const handleRowClick = vi.fn();

  renderRowWithActions({ onClick: handleRowClick, actions: [{ label: 'Inert' }] });
  fireEvent.click(firstActionButton());

  // An action button is a control: a click landing on one never reads as a click
  // on the row, even when the action does nothing itself.
  expect(handleRowClick).not.toHaveBeenCalled();
});

test('Clicking a sub-action menu does not fire the row onClick', () => {
  const handleRowClick = vi.fn();

  renderRowWithActions({
    onClick: handleRowClick,
    actions: [{ label: 'Menu', actions: [{ label: 'One' }] }],
  });
  fireEvent.click(firstActionButton());

  expect(handleRowClick).not.toHaveBeenCalled();
});

/*
 * Narrow containers. The row measures its own wrapper, not the viewport, so a
 * narrow drawer on a wide screen wraps its actions under the label.
 */

class NarrowResizeObserver {
  static width = 400;
  readonly disconnect = vi.fn();
  constructor(readonly callback: ResizeObserverCallback) {}
  observe(target: Element) {
    this.callback(
      [{ target, contentRect: { width: NarrowResizeObserver.width } } as ResizeObserverEntry],
      this as unknown as ResizeObserver
    );
  }
}

const withResizeObserver = (impl: unknown, run: () => void) => {
  const original = globalThis.ResizeObserver;
  (globalThis as Record<string, unknown>).ResizeObserver = impl;
  try {
    run();
  } finally {
    globalThis.ResizeObserver = original;
  }
};

test('Wraps its actions under the label in a narrow container', () => {
  withResizeObserver(NarrowResizeObserver, () => {
    NarrowResizeObserver.width = 400;
    renderRowWithActions({ actions: [{ label: 'Investigate' }] });

    // The attribute is the whole mechanism: an attribute selector on the row
    // rewrites the grid so the actions take their own row.
    expect(document.querySelector('.reqore-entity-row')!.getAttribute('data-narrow')).toBe('true');
  });
});

test('Keeps its actions beside the label in a wide container', () => {
  withResizeObserver(NarrowResizeObserver, () => {
    NarrowResizeObserver.width = 900;
    renderRowWithActions({ actions: [{ label: 'Investigate' }] });

    expect(document.querySelector('.reqore-entity-row')!.getAttribute('data-narrow')).toBeNull();
  });
});

test('Renders without a ResizeObserver implementation', () => {
  const original = globalThis.ResizeObserver;
  // Deliberately removed to exercise the guard.
  delete (globalThis as { ResizeObserver?: typeof ResizeObserver }).ResizeObserver;

  try {
    renderRowWithActions({ actions: [{ label: 'Investigate' }] });

    // Degrades to the wide layout rather than guessing.
    expect(document.querySelectorAll('.reqore-entity-row').length).toBe(1);
    expect(document.querySelector('.reqore-entity-row')!.getAttribute('data-narrow')).toBeNull();
  } finally {
    globalThis.ResizeObserver = original;
  }
});

/*
 * Narrow, the actions are buttons under the label by default (a fold into a menu is
 * opted into, never a row's default); with `narrowActions='menu'` two or more are one menu button.
 */

const menuButtons = () => document.querySelectorAll('.reqore-row-actions-menu-button');

test('Keeps two or more actions as buttons under the label in a narrow container, by default', () => {
  withResizeObserver(NarrowResizeObserver, () => {
    NarrowResizeObserver.width = 400;
    renderRowWithActions({ actions: [{ label: 'Run' }, { icon: 'DeleteBinLine', tooltip: 'Remove' }] });

    const row = document.querySelector('.reqore-entity-row')!;
    expect(row.getAttribute('data-narrow')).toBe('true');
    expect(row.getAttribute('data-actions')).toBe('row');
    expect(menuButtons()).toHaveLength(0);
    expect(row.querySelectorAll('.reqore-entity-row-actions .reqore-button')).toHaveLength(2);
    // a row of buttons as they are wide: the icon-only action stays an icon, not a line of its own
    expect(row.querySelector('.reqore-entity-row-actions')?.textContent).not.toContain('Remove');
  });
});

test('Folds two or more actions into one menu button in a narrow container with narrowActions="menu"', () => {
  withResizeObserver(NarrowResizeObserver, () => {
    NarrowResizeObserver.width = 400;
    renderRowWithActions({
      narrowActions: 'menu',
      actions: [{ label: 'Run' }, { icon: 'DeleteBinLine', tooltip: 'Remove' }],
    });

    const row = document.querySelector('.reqore-entity-row')!;
    expect(row.getAttribute('data-actions')).toBe('menu');
    expect(menuButtons()).toHaveLength(1);
    expect(menuButtons()[0].getAttribute('aria-label')).toBe('Actions: Process Incoming Order');
    expect(row.querySelectorAll('.reqore-entity-row-actions .reqore-button')).toHaveLength(1);
  });
});

test('Names the menu button with actionsMenuLabel', () => {
  withResizeObserver(NarrowResizeObserver, () => {
    NarrowResizeObserver.width = 400;
    renderRowWithActions({
      narrowActions: 'menu',
      actionsMenuLabel: 'Akce',
      actions: [{ label: 'Run' }, { label: 'Stop' }],
    });

    expect(menuButtons()[0].getAttribute('aria-label')).toBe('Akce: Process Incoming Order');
  });
});

test('Names the menu button "Actions" for a row whose label is not words', () => {
  withResizeObserver(NarrowResizeObserver, () => {
    NarrowResizeObserver.width = 400;
    renderRowWithActions({
      narrowActions: 'menu',
      label: <b>Process Incoming Order</b>,
      actions: [{ label: 'Run' }, { label: 'Stop' }],
    });

    expect(menuButtons()[0].getAttribute('aria-label')).toBe('Actions');
  });
});

test('Folded, each action keeps its own accessible name', () => {
  vi.useFakeTimers();
  try {
    withResizeObserver(NarrowResizeObserver, () => {
      NarrowResizeObserver.width = 400;
      renderRowWithActions({
        narrowActions: 'menu',
        actions: [
          { label: 'Run', 'aria-label': 'Run Process Incoming Order' },
          {
            icon: 'DeleteBinLine',
            tooltip: 'Remove',
            'aria-label': 'Remove Process Incoming Order',
          },
        ],
      });
    });
    fireEvent.click(menuButtons()[0]);
    act(() => {
      vi.advanceTimersByTime(1);
    });

    const items = Array.from(
      document.querySelectorAll('.reqore-popover-content [role="menuitem"]')
    ).map((item) => item.getAttribute('aria-label'));
    expect(items).toEqual(['Run Process Incoming Order', 'Remove Process Incoming Order']);
  } finally {
    vi.useRealTimers();
  }
});

test('Keeps the actions in sight, stacked, with narrowActions="stack"', () => {
  withResizeObserver(NarrowResizeObserver, () => {
    NarrowResizeObserver.width = 400;
    renderRowWithActions({ narrowActions: 'stack', actions: [{ label: 'Run' }, { label: 'Stop' }] });

    const row = document.querySelector('.reqore-entity-row')!;
    expect(row.getAttribute('data-narrow')).toBe('true');
    expect(row.getAttribute('data-actions')).toBe('stack');
    expect(menuButtons()).toHaveLength(0);
    expect(row.querySelectorAll('.reqore-entity-row-actions .reqore-button')).toHaveLength(2);
  });
});

test('Stacked, keeps a menu with no words of its own at the end of the label line, its icon alone', () => {
  withResizeObserver(NarrowResizeObserver, () => {
    NarrowResizeObserver.width = 400;
    renderRowWithActions({
      narrowActions: 'stack',
      actions: [
        { label: 'Run' },
        { icon: 'More2Line', tooltip: 'More actions', actions: [{ label: 'Show in chat' }] },
      ],
    });

    const row = document.querySelector('.reqore-entity-row')!;
    expect(row.getAttribute('data-actions')).toBe('stack');
    expect(row.getAttribute('data-line-end-menu')).toBe('true');
    // Run is stacked under the label; the menu is not one of the stacked actions
    const stacked = Array.from(row.querySelector('.reqore-entity-row-actions')!.children);
    expect(stacked).toHaveLength(1);
    expect(stacked[0].textContent).toContain('Run');
    // at the end of the label's line: its icon alone, named by its tooltip
    const end = row.querySelector('.reqore-entity-row-actions-end')!;
    const more = end.querySelector('.reqore-button') as HTMLElement;
    expect(more.textContent).not.toContain('More actions');
    expect(more.getAttribute('aria-label')).toBe('More actions');
  });
});

test("Stacked, a line-end menu takes no height of the label's line: it is centred on it", () => {
  withResizeObserver(NarrowResizeObserver, () => {
    NarrowResizeObserver.width = 400;
    renderRowWithActions({
      narrowActions: 'stack',
      actions: [{ icon: 'More2Line', tooltip: 'More actions', actions: [{ label: 'Show in chat' }] }],
    });

    const end = document.querySelector('.reqore-entity-row-actions-end') as HTMLElement;
    const style = getComputedStyle(end);
    expect(style.height).toBe('0px');
    expect(style.alignSelf).toBe('center');
    expect(style.alignItems).toBe('center');
    // nothing else of the row is stacked under the label
    expect(document.querySelector('.reqore-entity-row-actions')).toBeNull();
  });
});

test('Keeps a menu at the end of the label line only when stacked', () => {
  withResizeObserver(NarrowResizeObserver, () => {
    const actions = [
      { label: 'Run' },
      { icon: 'More2Line', tooltip: 'More actions', actions: [{ label: 'Show in chat' }] },
    ];
    NarrowResizeObserver.width = 400;
    renderRowWithActions({ actions });
    expect(document.querySelector('.reqore-entity-row-actions-end')).toBeNull();
    expect(document.querySelector('.reqore-entity-row')!.hasAttribute('data-line-end-menu')).toBe(false);
    cleanup();

    NarrowResizeObserver.width = 900;
    renderRowWithActions({ narrowActions: 'stack', actions });
    expect(document.querySelector('.reqore-entity-row-actions-end')).toBeNull();
    expect(document.querySelectorAll('.reqore-entity-row-actions > *')).toHaveLength(2);
  });
});

/** The rules written for an element under a coarse pointer (`&&`: its class twice). */
const coarseRulesOf = (element: Element): string =>
  (
    Array.from(document.querySelectorAll('style'))
      .map((style) => style.textContent)
      .join('')
      .match(/@media \(pointer: ?coarse\)\{(?:[^{}]*\{[^{}]*\})+\}/g) ?? []
  )
    .filter((block) =>
      Array.from(element.classList).some((name) => block.includes(`.${name}.${name}`))
    )
    .join('');

/** Every rule written under a coarse pointer. */
const allCoarseRules = () =>
  Array.from(document.querySelectorAll('style'))
    .map((style) => style.textContent)
    .join('')
    .match(/@media \(pointer: ?coarse\)\{(?:[^{}]*\{[^{}]*\})+\}/g)
    ?.join('') ?? '';

const LINE_END_ACTIONS = [
  { label: 'Run' },
  { label: 'Pause' },
  { icon: 'More2Line', tooltip: 'More actions', actions: [{ label: 'Rename' }] },
];

test("Stacked, the menu at the label line's end is the label line's neighbour alone", () => {
  withResizeObserver(NarrowResizeObserver, () => {
    NarrowResizeObserver.width = 320;
    renderRowWithActions({
      icon: 'DatabaseLine',
      description: 'Copies every table to cold storage each night',
      metadata: 'backup',
      narrowActions: 'stack',
      actions: LINE_END_ACTIONS,
    });

    const body = document.querySelector('.reqore-entity-row-body') as HTMLElement;
    const label = body.querySelector('.reqore-entity-row-label') as HTMLElement;
    const end = document.querySelector('.reqore-entity-row-actions-end') as HTMLElement;
    // drawn in the body, beside the label's line: not beside the whole body
    expect(end.parentElement).toBe(body);
    expect(end.previousElementSibling).toBe(label);
    // the body is two columns: the label's line and the menu, and the lines under them span both
    expect(getComputedStyle(body).display).toBe('grid');
    expect(getComputedStyle(body).gridTemplateColumns.replace(/\s/g, '')).toBe('minmax(0,1fr)auto');
    expect(getComputedStyle(label).gridColumn).toBe('1');
    expect(getComputedStyle(end).gridColumn).toBe('2');
    const under = Array.from(body.children).filter((child) => child !== label && child !== end);
    expect(under).toHaveLength(2);
    under.forEach((line) => expect(getComputedStyle(line).gridColumn).toBe('1 / -1'));
    // the stacked actions stay under the body, and the menu is none of them
    const stacked = document.querySelector('.reqore-entity-row-actions') as HTMLElement;
    expect(stacked.parentElement).not.toBe(body);
    expect(stacked.children).toHaveLength(2);
  });
});

test("Stacked, the menu at the line's end takes a finger's area, not a finger's height", () => {
  withResizeObserver(NarrowResizeObserver, () => {
    NarrowResizeObserver.width = 320;
    renderRowWithActions({ narrowActions: 'stack', actions: LINE_END_ACTIONS });

    const more = document.querySelector('.reqore-entity-row-actions-end .reqore-button')!;
    expect(coarseRulesOf(more)).toMatch(/::after\{[^}]*top:min\(0px, ?calc\(50% - 22px/);
    // a stacked action keeps a finger's height; the menu is drawn its own
    const coarse = allCoarseRules();
    expect(coarse).toMatch(/\.reqore-entity-row-actions ?> ?\.reqore-button\{min-height:44px/);
    expect(coarse).not.toMatch(/actions-end/);
  });
});

test("Keeps the body one column where no menu is at the label line's end", () => {
  withResizeObserver(NarrowResizeObserver, () => {
    const cases: Record<string, unknown>[] = [
      // wide, with the menu among the actions
      { narrowActions: 'stack', actions: LINE_END_ACTIONS, width: 900 },
      // wide, the actions under the words
      { actionsPosition: 'below', actions: LINE_END_ACTIONS, width: 900 },
      // narrow, in a row, and folded into a menu
      { narrowActions: 'row', actions: LINE_END_ACTIONS, width: 320 },
      { narrowActions: 'menu', actions: LINE_END_ACTIONS, width: 320 },
      // narrow and stacked, with no menu of icon alone
      { narrowActions: 'stack', actions: [{ label: 'Run' }, { label: 'Pause' }], width: 320 },
    ];

    for (const { width, ...props } of cases) {
      NarrowResizeObserver.width = width as number;
      renderRowWithActions({ description: 'Copies every table each night', ...props });
      const body = document.querySelector('.reqore-entity-row-body') as HTMLElement;
      expect(getComputedStyle(body).display).toBe('flex');
      expect(body.querySelector('.reqore-entity-row-actions-end')).toBeNull();
      cleanup();
    }
  });
});

test('Keeps a single action a button when narrow, and every action inline when wide', () => {
  withResizeObserver(NarrowResizeObserver, () => {
    NarrowResizeObserver.width = 400;
    renderRowWithActions({ actions: [{ label: 'Run' }] });
    expect(menuButtons()).toHaveLength(0);
    cleanup();

    NarrowResizeObserver.width = 900;
    renderRowWithActions({ actions: [{ label: 'Run' }, { label: 'Stop' }] });
    expect(menuButtons()).toHaveLength(0);
    expect(document.querySelectorAll('.reqore-entity-row-actions .reqore-button')).toHaveLength(2);
  });
});

test('Stacked, labels an action whose label is empty with its tooltip, a menu too', () => {
  withResizeObserver(NarrowResizeObserver, () => {
    NarrowResizeObserver.width = 400;
    renderRowWithActions({
      narrowActions: 'stack',
      actions: [
        { label: '', icon: 'DeleteBinLine', tooltip: 'Remove' },
        {
          label: '',
          icon: 'More2Line',
          tooltip: 'More actions',
          actions: [{ label: 'Show in chat' }],
        },
      ],
    });

    const [remove] = Array.from(
      document.querySelector('.reqore-entity-row-actions')!.children
    ) as HTMLElement[];
    expect(remove.textContent).toContain('Remove');
    // a menu with no words of its own stays at the end of the label's line, its icon alone
    const more = document.querySelector('.reqore-entity-row-actions-end .reqore-button')!;
    expect(more.getAttribute('aria-label')).toBe('More actions');
  });
});

/*
 * `actionsPosition='below'`: a wide row puts its actions under its words, as a narrow one does, so a
 * description of a few lines keeps the row's width.
 */

test('Puts the actions under the words of a wide row with actionsPosition="below"', () => {
  withResizeObserver(NarrowResizeObserver, () => {
    NarrowResizeObserver.width = 900;
    renderRowWithActions({ actionsPosition: 'below', actions: [{ label: 'Run' }, { label: 'Stop' }] });

    const row = document.querySelector('.reqore-entity-row')!;
    expect(row.getAttribute('data-narrow')).toBeNull();
    // the attribute is the mechanism: the narrow grid, the actions on a row of their own under the words
    expect(row.getAttribute('data-actions-position')).toBe('below');
    expect(row.querySelectorAll('.reqore-entity-row-actions .reqore-button')).toHaveLength(2);
    cleanup();

    renderRowWithActions({ actions: [{ label: 'Run' }, { label: 'Stop' }] });
    expect(document.querySelector('.reqore-entity-row')!.hasAttribute('data-actions-position')).toBe(false);
  });
});

test('Leaves a narrow row to narrowActions whatever its actionsPosition', () => {
  withResizeObserver(NarrowResizeObserver, () => {
    NarrowResizeObserver.width = 400;
    renderRowWithActions({
      actionsPosition: 'below',
      narrowActions: 'stack',
      actions: [{ label: 'Run' }, { label: 'Stop' }],
    });

    const row = document.querySelector('.reqore-entity-row')!;
    expect(row.getAttribute('data-narrow')).toBe('true');
    expect(row.getAttribute('data-actions')).toBe('stack');
    expect(row.hasAttribute('data-actions-position')).toBe(false);
  });
});

test('Draws no actions under the words of a row that has none', () => {
  withResizeObserver(NarrowResizeObserver, () => {
    NarrowResizeObserver.width = 900;
    renderRowWithActions({ actionsPosition: 'below' });

    expect(document.querySelector('.reqore-entity-row')!.hasAttribute('data-actions-position')).toBe(false);
    expect(document.querySelector('.reqore-entity-row-actions')).toBeNull();
  });
});

const renderAvatarRow = (props: Partial<React.ComponentProps<typeof ReqoreEntityRow>>) =>
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreEntityRow label='Ada Lovelace' {...props} />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

test('An avatar takes the leading slot in place of the icon tile', () => {
  renderAvatarRow({ icon: 'UserLine', avatar: { image: 'https://example.com/ada.png' } });

  const avatar = document.querySelector('.reqore-entity-row-avatar');
  expect(avatar).toBeTruthy();
  expect(avatar?.querySelector('.reqore-avatar-image')).toBeTruthy();
  expect(document.querySelector('.reqore-entity-row-icon-tile')).toBeNull();
  expect(document.querySelector('.reqore-entity-row-icon')).toBeNull();
  cleanup();
});

test("An avatar is named by the row's label and takes the row's size unless it names its own", () => {
  renderAvatarRow({ size: 'big', avatar: { initials: true } });
  const avatar = document.querySelector('.reqore-entity-row-avatar') as HTMLElement;
  expect(avatar.getAttribute('aria-label')).toBe('Ada Lovelace');
  expect(avatar.textContent).toBe('AL');
  expect(getComputedStyle(avatar).width).toBe('40px');
  cleanup();

  renderAvatarRow({ avatar: { label: 'Countess', size: 'small' } });
  const own = document.querySelector('.reqore-entity-row-avatar') as HTMLElement;
  expect(own.getAttribute('aria-label')).toBe('Countess');
  expect(getComputedStyle(own).width).toBe('24px');
  cleanup();
});

test('showIcon={false} hides the avatar as it hides an icon', () => {
  renderAvatarRow({ showIcon: false, avatar: {} });
  expect(document.querySelector('.reqore-entity-row-avatar')).toBeNull();
  cleanup();
});

/*
 * A group action (`group`), as a panel's: its actions drawn joined, one outline, the buttons touching. Narrow,
 * one to a line or folded into a menu, they are listed one by one.
 */

const actionGroups = () => document.querySelectorAll('.reqore-entity-row-action-group');
// a button draws its label more than once (animated copies): the first is the one read
const buttonWords = (button: Element) =>
  button.querySelector('.reqore-button-text-content')?.textContent?.trim();
const fixFirstThenGroup = [
  { label: 'Authorize', intent: 'info' },
  { group: [{ label: 'Edit' }, { label: 'Test' }] },
];

test('Draws a group action as one stacked group after the actions before it', () => {
  withResizeObserver(NarrowResizeObserver, () => {
    NarrowResizeObserver.width = 900;
    renderRowWithActions({ actions: fixFirstThenGroup });

    expect(actionGroups()).toHaveLength(1);
    const grouped = Array.from(actionGroups()[0].querySelectorAll('.reqore-button')).map(buttonWords);
    expect(grouped).toEqual(['Edit', 'Test']);
    // the action before the group stands on its own, outside it
    const all = document.querySelectorAll('.reqore-entity-row-actions .reqore-button');
    expect(all).toHaveLength(3);
    expect(actionGroups()[0].contains(all[0])).toBe(false);
  });
  cleanup();
});

test('Keeps a group in a row of buttons under the label in a narrow container', () => {
  withResizeObserver(NarrowResizeObserver, () => {
    NarrowResizeObserver.width = 400;
    renderRowWithActions({ actions: fixFirstThenGroup });

    expect(document.querySelector('.reqore-entity-row')!.getAttribute('data-actions')).toBe('row');
    expect(actionGroups()).toHaveLength(1);
  });
  cleanup();
});

test('Lists a group action by action, one to a line, with narrowActions="stack"', () => {
  withResizeObserver(NarrowResizeObserver, () => {
    NarrowResizeObserver.width = 400;
    renderRowWithActions({ narrowActions: 'stack', actions: fixFirstThenGroup });

    expect(actionGroups()).toHaveLength(0);
    const buttons = Array.from(
      document.querySelectorAll('.reqore-entity-row-actions .reqore-button')
    ).map(buttonWords);
    expect(buttons).toEqual(['Authorize', 'Edit', 'Test']);
  });
  cleanup();
});

test('Counts a group action by action: a lone group of two folds into the menu', () => {
  withResizeObserver(NarrowResizeObserver, () => {
    NarrowResizeObserver.width = 400;
    renderRowWithActions({
      narrowActions: 'menu',
      actions: [{ group: [{ label: 'Edit' }, { label: 'Test' }] }],
    });

    expect(document.querySelector('.reqore-entity-row')!.getAttribute('data-actions')).toBe('menu');
    expect(menuButtons()).toHaveLength(1);
    expect(actionGroups()).toHaveLength(0);
  });
  cleanup();
});

test.each([
  ['wide', 'start', 'end', true],
  ['wide, centered', 'center', 'end', false],
  ['wide, the actions under the words', 'start', 'below', false],
] as const)(
  "<EntityRow /> keeps actions with no edge in a box of the label's line: %s",
  (_name, verticalAlign, actionsPosition, onTheLine) => {
    const onClick = vi.fn();
    render(
      <ReqoreUIProvider>
        <ReqoreLayoutContent>
          <ReqoreContent>
            <ReqoreEntityRow
              label='Nightly backup'
              verticalAlign={verticalAlign}
              actionsPosition={actionsPosition}
              padded={false}
              actions={[
                { label: 'Run', flat: true, minimal: true },
                { label: 'Edit', size: 'big', flat: true, minimal: true, onClick },
              ]}
            />
          </ReqoreContent>
        </ReqoreLayoutContent>
      </ReqoreUIProvider>
    );

    const row = document.querySelector('.reqore-entity-row')!;
    const box = row.querySelector('.reqore-entity-row-line-actions');
    expect(!!box).toBe(onTheLine);
    expect(row.querySelectorAll('.reqore-entity-row-actions .reqore-button')).toHaveLength(2);
    // the row keeps room for its tallest action, a big one
    expect(getComputedStyle(row).minHeight).toBe(onTheLine ? '48px' : 'auto');
    // with no padding to reach over, the words make room for the whole button
    expect(box && getComputedStyle(box).minHeight).toBe(onTheLine ? '48px' : null);

    fireEvent.click(row.querySelectorAll('.reqore-button')[1]);
    expect(onClick).toHaveBeenCalledTimes(1);
  }
);

test('<EntityRow /> with verticalAlign="start" and no actions keeps no room for one', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreEntityRow label='Nightly backup' verticalAlign='start' actions={[]} />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  const row = document.querySelector('.reqore-entity-row')!;
  expect(row.querySelector('.reqore-entity-row-line-actions')).toBeNull();
  expect(getComputedStyle(row).minHeight).toBe('auto');
});

test('<EntityRow /> whose padding holds the button gives its words no more room', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreEntityRow
            label='Nightly backup'
            verticalAlign='start'
            actions={[{ label: 'Run', flat: true, minimal: true }]}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  const box = document.querySelector('.reqore-entity-row-line-actions')!;
  // less than the label's own 15px text, so the box is that line and the words stay where they are
  expect(parseFloat(getComputedStyle(box).minHeight)).toBeLessThan(15);
});

test('<EntityRow /> aligned to its first line starts a button one can see where its words start', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreEntityRow
            label='Nightly backup'
            verticalAlign='start'
            padded={false}
            actions={[{ label: 'Run' }, { icon: 'Edit2Line', flat: true, minimal: true }]}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  const row = document.querySelector('.reqore-entity-row')!;
  // one button with an edge is enough: none of them is centred on the label's line
  expect(row.querySelector('.reqore-entity-row-line-actions')).toBeNull();
  // the words get no room above them: only the button's height, for a label lower than it
  expect(getComputedStyle(row).minHeight).toBe('auto');
  expect(getComputedStyle(row.querySelector('.reqore-entity-row-body')!).minHeight).toBe('38px');
});

test.each([
  ['an icon with no edge', { flat: true, minimal: true }, {}, true],
  ['an icon with no edge or wash', { flat: true, transparent: true }, {}, true],
  ['a bordered icon', {}, {}, false],
  ['a filled icon', { flat: true }, {}, false],
  ['an icon washed in its intent', { flat: true, minimal: true, intent: 'danger' }, {}, false],
  ['words', { flat: true, minimal: true, label: 'Remove' }, {}, false],
  ['an icon in a row with no padding', { flat: true, minimal: true }, { padded: false }, false],
] as const)('<EntityRow /> ending in %s', (_name, action, props, reaches) => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreEntityRow
            label='Nightly backup'
            {...props}
            actions={[{ icon: 'DeleteBin7Line', tooltip: 'Remove', ...action }]}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  const actions = document.querySelector('.reqore-entity-row-actions')!;
  const marginRight = parseFloat(getComputedStyle(actions).marginRight) || 0;
  // the button's unseen box reaches into the row's padding (24px), never past it
  expect(marginRight < 0).toBe(reaches);
  expect(marginRight).toBeGreaterThanOrEqual(-24);
});
