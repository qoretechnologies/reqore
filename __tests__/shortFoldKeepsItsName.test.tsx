import { cleanup, render } from '@testing-library/react';
import {
  ReqoreLayoutContent,
  ReqoreSegmentedControl,
  ReqoreTabs,
  ReqoreTabsContent,
  ReqoreUIProvider,
} from '../src';

// A fold worded by a function shortens to how many it holds ("+4") when its words do not fit. That
// is enough for an eye that sees the row, not for a screen reader, which read the button as "+4".
// The short fold keeps its full label as its accessible name; a fold that draws its full label
// needs no other name.

const ITEMS = ['Running', 'Failing', 'Never run', 'Disabled', 'Archived', 'Paused'];
const nameTheFolded = (folded: { label?: string | number }[]) =>
  `${folded[0]?.label} and ${folded.length - 1} more`;

const draw = (node: JSX.Element) =>
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>{node}</ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

/** How many a fold in its short form says it holds ("+4"), or nothing when it is drawn in full. A
 *  button repeats its label in the boxes it sizes itself by, so the text is the label, repeated. */
const shortCount = (fold: HTMLElement | null) => {
  const text = fold?.textContent?.trim() ?? '';

  return /^(\+\d+)+$/.test(text) ? Number(text.match(/^\+(\d+)/)![1]) : undefined;
};

/** Draws narrower and narrower until the fold shows its short form, and gives the fold. */
const narrowUntilShort = (drawAt: (width: number) => void, foldSelector: string) => {
  for (let width = 600; width >= 60; width -= 10) {
    drawAt(width);
    const fold = document.querySelector<HTMLElement>(foldSelector);
    if (fold && shortCount(fold)) {
      return fold;
    }
    cleanup();
  }
  throw new Error('the fold never showed its short form');
};

/** Draws narrower and narrower until something folds behind its full label, and gives the fold. */
const narrowUntilFolded = (drawAt: (width: number) => void, foldSelector: string) => {
  for (let width = 600; width >= 60; width -= 10) {
    drawAt(width);
    const fold = document.querySelector<HTMLElement>(foldSelector);
    if (fold && !shortCount(fold)) {
      return fold;
    }
    cleanup();
  }
  throw new Error('nothing folded behind its full label');
};

/** The words a fold's menu would list: its label, the full one. */
const fullLabelOf = (fold: HTMLElement) => {
  const folded = shortCount(fold)!;

  return nameTheFolded(ITEMS.slice(ITEMS.length - folded).map((label) => ({ label })));
};

afterEach(() => cleanup());

describe('a fold in its short form', () => {
  const segmented = (width: number) =>
    draw(
      <ReqoreSegmentedControl
        _testWidth={width}
        items={ITEMS.map((label) => ({ value: label, label }))}
        overflowLabel={nameTheFolded}
      />
    );
  const tabs = (width: number) =>
    draw(
      <ReqoreTabs
        _testWidth={width}
        tabs={ITEMS.map((label) => ({ id: label, label }))}
        overflowLabel={nameTheFolded}
      >
        <ReqoreTabsContent tabId='Running'>Running</ReqoreTabsContent>
      </ReqoreTabs>
    );

  test.each([
    ['segmented control', segmented, '.reqore-segmented-control-more'],
    ['tabs', tabs, '.reqore-tabs-list-item-menu'],
  ] as const)('of a %s keeps its full label as its name', (_, drawAt, foldSelector) => {
    const fold = narrowUntilShort(drawAt, foldSelector);
    const button = fold.closest('button') ?? fold.querySelector('button')!;

    expect(button.getAttribute('aria-label')).toBe(fullLabelOf(fold));
  });

  test.each([
    ['segmented control', segmented, '.reqore-segmented-control-more'],
    ['tabs', tabs, '.reqore-tabs-list-item-menu'],
  ] as const)('of a %s drawn in full needs no other name', (_, drawAt, foldSelector) => {
    const fold = narrowUntilFolded(drawAt, foldSelector);
    const button = fold.closest('button') ?? fold.querySelector('button')!;

    expect(button.textContent).toContain('more');
    expect(button.hasAttribute('aria-label')).toBe(false);
  });
});
