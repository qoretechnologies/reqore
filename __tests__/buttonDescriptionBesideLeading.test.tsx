// Copyright 2026 Qore Technologies, s.r.o.
import { render } from '@testing-library/react';
import {
  ReqoreButton,
  ReqoreContent,
  ReqoreKeyboardShortcut,
  ReqoreLayoutContent,
  ReqoreUIProvider,
} from '../src';

const renderButton = (props: Partial<React.ComponentProps<typeof ReqoreButton>>) =>
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreButton
            wrap
            description='Slower to come back: the first requests rebuild what the cache held.'
            {...props}
          >
            Restart the service
          </ReqoreButton>
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

/**
 * A description drawn at the label (`descriptionUnderLabel`, a leading node's default) shares its
 * row with the room its icon or leading node keeps, so it takes what is left of the row and may
 * shrink. The button's own rule for a description (never shrunk, as wide as the button) once won
 * over the row's, and the description ran past the button's edge by the node's width.
 */
describe('a description at the label', () => {
  it('takes what is left of its row beside a leading node', () => {
    renderButton({ leading: <ReqoreKeyboardShortcut shortcut='1' /> });

    const description = document.querySelector<HTMLElement>(
      '.reqore-button-description-row > .reqore-button-description'
    )!;

    expect(description).toBeTruthy();
    expect(getComputedStyle(description).flexShrink).toBe('1');
    expect(getComputedStyle(description).minWidth).toBe('0px');
  });

  it('takes what is left of its row beside an icon', () => {
    renderButton({ icon: 'Number1', descriptionUnderLabel: true });

    const description = document.querySelector<HTMLElement>(
      '.reqore-button-description-row > .reqore-button-description'
    )!;

    expect(getComputedStyle(description).flexShrink).toBe('1');
  });

  it('breaks a word longer than its line instead of running past the button', () => {
    renderButton({ leading: <ReqoreKeyboardShortcut shortcut='1' /> });

    const description = document.querySelector<HTMLElement>('.reqore-button-description')!;

    expect(getComputedStyle(description).overflowWrap).toBe('break-word');
  });

  it('keeps a description under the whole button whole', () => {
    renderButton({ icon: 'Number1' });

    const description = document.querySelector<HTMLElement>('.reqore-button-description')!;

    // not in a row of its own: the button's column never shrinks it
    expect(description.closest('.reqore-button-description-row')).toBeNull();
    expect(getComputedStyle(description).flexShrink).toBe('0');
  });
});
