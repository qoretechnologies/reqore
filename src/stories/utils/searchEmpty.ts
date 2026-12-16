// Copyright 2026 Qore Technologies, s.r.o.

import { expect } from 'storybook/test';
import { SIZE_TO_PX, TSizes } from '../../constants/sizes';
import { requiredElement } from './required';

/**
 * What a list a search emptied says, measured (`ReqoreSearchEmpty`, the same in a table, a key-value table and a
 * collection): its sentence and hint run on one line, breaking only where the line is full, and the way to clear the
 * searches, where there is one, is on a line of its own under them, a small gap away and a size smaller than the
 * list's controls.
 *
 * `prefix` is the list's class (`reqore-table`, `reqore-collection`); `size` the list's own size.
 */
export const expectSearchEmptyOnOneLine = async (
  box: ParentNode,
  prefix: string,
  { clear, size = 'normal' }: { clear?: boolean; size?: TSizes } = {}
) => {
  const says = requiredElement(`.${prefix}-empty-says`, 'the sentence', box);
  const searches = requiredElement(`.${prefix}-empty-for`, 'the searches', says);
  const hint = says.querySelector<HTMLElement>(`.${prefix}-empty-hint`);

  if (hint) {
    const lastOfSearches = Array.from(searches.getClientRects()).pop();
    const firstOfHint = hint.getClientRects()[0];
    const line = says.parentElement?.getBoundingClientRect().width ?? 0;

    // the hint starts on the line the searches end on, or that line was full
    await expect(
      !!lastOfSearches &&
        !!firstOfHint &&
        (Math.abs(firstOfHint.top - lastOfSearches.top) < 2 ||
          says.getBoundingClientRect().width >= line - 1),
      'the hint follows the searches on their line'
    ).toBe(true);
  }

  const button = box.querySelector<HTMLElement>(`.${prefix}-empty-clear`);

  await expect(!!button, 'a way to clear the searches').toBe(!!clear);

  if (button) {
    const gap = button.getBoundingClientRect().top - says.getBoundingClientRect().bottom;

    await expect(gap, 'the clear button is under the sentence, a small gap away').toBeGreaterThan(0);
    await expect(gap, 'the clear button is under the sentence, a small gap away').toBeLessThanOrEqual(8);
    await expect(
      button.getBoundingClientRect().height,
      'the clear button is a size smaller than the list'
    ).toBeLessThan(SIZE_TO_PX[size]);
    // as wide as what it says, not the message's width
    await expect(button.getBoundingClientRect().width).toBeLessThan(
      (says.parentElement?.getBoundingClientRect().width ?? 0) / 2 + 1
    );
  }
};
