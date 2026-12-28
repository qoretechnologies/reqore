import { act, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ReqoreButton, ReqoreControlGroup, ReqoreInput, ReqoreUIProvider } from '../src';
import { bottomActionsDoNotFit } from '../src/components/Panel';
import { readWithoutTapAreas, TAP_AREAS_AWAY_ATTRIBUTE } from '../src/helpers/layout';
import { TAP_AREA_ATTRIBUTE } from '../src/styles';

/**
 * A finger's area past a small control's edge (`tapArea`) takes no room, so it never makes what holds the control
 * read as full.
 *
 * Under a coarse pointer the area is an unseen box reaching past the control, and `scrollWidth` counts it: a row of
 * actions that fit read as one past its edge, and a panel's head folded its actions into its "⋯" on a phone (its
 * bottom bar stacked) where with a mouse they stayed on their line. A fit is read with the areas put away.
 *
 * jsdom lays nothing out, so the row is modelled: each child declares its width, the overflow button is 40px, and
 * where the pointer is coarse a control with a tap area reaches `OVERHANG` px past the row's edge, unless the row's
 * areas are put away while it is read.
 */

const OVERHANG = 7;
const CHILD_WIDTH = 50;

let coarse = true;

const media = (query: string) =>
  ({
    matches: coarse && query === '(pointer: coarse)',
    media: query,
    onchange: null,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    addListener: () => undefined,
    removeListener: () => undefined,
    dispatchEvent: () => false,
  }) as MediaQueryList;

/** What a row's content reaches: what it holds, and a tap area's overhang where one is drawn and not put away. */
const reachOf = (row: HTMLElement, content: number) =>
  content +
  (coarse && row.querySelector(`[${TAP_AREA_ATTRIBUTE}]`) && !row.hasAttribute(TAP_AREAS_AWAY_ATTRIBUTE)
    ? OVERHANG
    : 0);

const contentOf = (group: HTMLElement) =>
  Array.from(group.children).reduce(
    (total, child) => total + Number((child as HTMLElement).dataset.testWidth ?? 40),
    0
  );

const modelGroup = (group: HTMLElement, available: number) => {
  Object.defineProperty(group, 'scrollWidth', {
    configurable: true,
    get: () => reachOf(group, contentOf(group)),
  });
  Object.defineProperty(group, 'clientWidth', {
    configurable: true,
    get: () => Math.min(contentOf(group), available),
  });
  Object.defineProperty(group.parentElement!, 'clientWidth', { configurable: true, get: () => available });
};

class TestResizeObserver {
  constructor(readonly callback: ResizeObserverCallback) {}
  observe() {
    window.addEventListener('resize', this.deliver);
  }
  unobserve() {}
  disconnect() {
    window.removeEventListener('resize', this.deliver);
  }
  private deliver = () => this.callback([], this as never);
}

beforeEach(() => {
  coarse = true;
  vi.useFakeTimers();
  vi.stubGlobal('ResizeObserver', TestResizeObserver);
  vi.stubGlobal('matchMedia', media);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

/** A responsive row of two actions and a small Delete with a tap area, given `available` px. */
const renderRow = (available: number) => {
  const view = render(
    <ReqoreUIProvider>
      <div>
        <ReqoreControlGroup responsive>
          <span data-test-width={CHILD_WIDTH} data-testid='action-0'>
            Rename
          </span>
          <span data-test-width={CHILD_WIDTH} data-testid='action-1'>
            Share
          </span>
          <ReqoreButton icon='DeleteBinLine' tapArea data-test-width={CHILD_WIDTH} data-testid='action-2' />
        </ReqoreControlGroup>
      </div>
    </ReqoreUIProvider>
  );
  const group = view.container.querySelector('.reqore-control-group') as HTMLElement;
  modelGroup(group, available);
  act(() => {
    window.dispatchEvent(new Event('resize'));
    vi.advanceTimersByTime(250);
  });
  return group;
};

describe('a tap area is no overflow', () => {
  it('marks the controls that draw one, so a row around them can keep their area whole', () => {
    const { container } = render(
      <ReqoreUIProvider>
        <ReqoreButton icon='DeleteBinLine' tapArea className='with-area' />
        <ReqoreButton icon='DeleteBinLine' className='without-area' />
        <ReqoreInput value='orders' onChange={() => undefined} clearButtonTapArea onClearClick={() => undefined} />
      </ReqoreUIProvider>
    );

    expect(container.querySelector('.with-area')!.hasAttribute(TAP_AREA_ATTRIBUTE)).toBe(true);
    expect(container.querySelector('.without-area')!.hasAttribute(TAP_AREA_ATTRIBUTE)).toBe(false);
    expect(container.querySelector('.reqore-clear-input-button')!.hasAttribute(TAP_AREA_ATTRIBUTE)).toBe(true);
  });

  it('keeps a row of actions that fit whole on a touch screen, though a tap area reaches past its edge', () => {
    const group = renderRow(3 * CHILD_WIDTH);

    expect(group.querySelector('.reqore-control-group-overflow')).toBeNull();
    expect(group.querySelectorAll('[data-testid^="action-"]')).toHaveLength(3);
    // the areas are back once the row is read
    expect(group.hasAttribute(TAP_AREAS_AWAY_ATTRIBUTE)).toBe(false);
  });

  it('still folds a row whose actions do not fit', () => {
    const group = renderRow(2 * CHILD_WIDTH);

    expect(group.querySelector('.reqore-control-group-overflow')).not.toBeNull();
  });

  it("keeps a panel's bottom bar on its line on a touch screen, though a tap area reaches past a button", () => {
    const bar = document.createElement('div');
    const button = document.createElement('button');
    button.className = 'reqore-button';
    button.setAttribute(TAP_AREA_ATTRIBUTE, '');
    bar.append(button);
    document.body.append(bar);
    for (const [box, width] of [
      [bar, 300],
      [button, 30],
    ] as const) {
      Object.defineProperty(box, 'scrollWidth', { configurable: true, get: () => reachOf(bar, width) });
      Object.defineProperty(box, 'clientWidth', { configurable: true, get: () => width });
    }

    expect(bottomActionsDoNotFit(bar)).toBe(false);
    bar.remove();
  });

  it('reads a fit as it is where the pointer is a mouse: there is no area to put away', () => {
    coarse = false;
    const row = document.createElement('div');

    expect(readWithoutTapAreas(row, () => row.hasAttribute(TAP_AREAS_AWAY_ATTRIBUTE))).toBe(false);
  });
});
