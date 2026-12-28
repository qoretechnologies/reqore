import type { KeyboardEvent } from 'react';

/** Enter and Space: the keys that press a button. */
export const isPressKey = (event: Pick<KeyboardEvent, 'key'>): boolean =>
  event.key === 'Enter' || event.key === ' ' || event.key === 'Spacebar';

/**
 * Presses an element drawn as a button (`role='button'`) from the keyboard, as a `<button>` is
 * pressed: Enter or Space clicks it, so its `onClick` runs with a real click and the page does not
 * scroll. A key pressed in a control inside it (a link in its words, a button in its footer) is that
 * control's, and a handler that has already taken the key (`preventDefault`) keeps it.
 */
export const pressOnEnterOrSpace = (event: KeyboardEvent<HTMLElement>): void => {
  if (event.defaultPrevented || event.target !== event.currentTarget || !isPressKey(event)) {
    return;
  }

  event.preventDefault();
  event.currentTarget.click();
};
