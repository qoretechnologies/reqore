/**
 * Motion off means settled from the first frame.
 *
 * When motion is off (`prefers-reduced-motion`, or a Reqore `animations` switch) a drawer, modal,
 * notification or clear button is drawn where it rests in the very commit that shows it. Skipping
 * the tween (`immediate`) is not enough: the first frame was still drawn with the transition's
 * `from` styles - a drawer transparent and 80px off its edge, a modal at half its size - until the
 * next animation frame, and anything that read the page in that frame saw a dialog not yet there.
 *
 * Each test reads the styles right after the commit that opens the element: no `waitFor`, which is
 * exactly what hid this.
 */
import { act, render } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import {
  ReqoreContent,
  ReqoreDrawer,
  ReqoreLayoutContent,
  ReqoreModal,
  ReqoreUIProvider,
  useReqoreProperty,
} from '../src';
import ReqoreInputClearButton from '../src/components/InputClearButton';
import { settledTransition } from '../src/constants/animations';
import { REDUCED_MOTION_QUERY } from '../src/hooks/usePrefersReducedMotion';
import { IReqoreUIProviderProps } from '../src/containers/UIProvider';

const originalMatchMedia = window.matchMedia;

/** The browser asks for reduced motion (jsdom has no `matchMedia` of its own). */
const askForReducedMotion = () => {
  window.matchMedia = ((query: string) => ({
    matches: query === REDUCED_MOTION_QUERY,
    media: query,
    onchange: null,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    addListener: () => undefined,
    removeListener: () => undefined,
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
};

afterEach(() => {
  window.matchMedia = originalMatchMedia;
});

let open: () => void = () => undefined;

const Dialogs = ({ modal }: { modal?: boolean }) => {
  const [isOpen, setOpen] = useState(false);
  open = () => setOpen(true);
  return modal ? (
    <ReqoreModal isOpen={isOpen}>Modal body</ReqoreModal>
  ) : (
    <ReqoreDrawer isOpen={isOpen} position='right' label='Drawer'>
      Drawer body
    </ReqoreDrawer>
  );
};

const renderClosed = (options: IReqoreUIProviderProps['options'], modal?: boolean) =>
  render(
    <ReqoreUIProvider options={options}>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <Dialogs modal={modal} />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

/** Opens the dialog and reads it in the commit that showed it: before any animation frame. */
const openAndReadFirstFrame = (selector: string) => {
  act(() => open());
  const element = document.querySelector<HTMLElement>(selector);
  expect(element).not.toBeNull();
  return element!;
};

describe('settledTransition', () => {
  const steps = { from: { opacity: 0 }, enter: { opacity: 1 }, leave: { opacity: 0.5 } };

  it('starts a settled transition where it rests, and skips the tween', () => {
    expect(settledTransition(steps, true)).toEqual({
      from: { opacity: 1 },
      enter: { opacity: 1 },
      leave: { opacity: 0.5 },
      immediate: true,
    });
  });

  it('leaves a moving transition as it is', () => {
    expect(settledTransition(steps, false)).toEqual({ ...steps, immediate: false });
  });
});

describe('a dialog with motion off is where it rests in its first frame', () => {
  it.each([
    ['dialog animations off', { animations: { dialogs: false } }, false],
    ['reduced motion', undefined, true],
  ])('a drawer, with %s', (_name, options, reduced) => {
    if (reduced) askForReducedMotion();
    renderClosed(options);
    const drawer = openAndReadFirstFrame('.reqore-drawer-resizable');
    expect(drawer.style.opacity).toBe('1');
    // no translate left over from the slide in
    expect(drawer.style.transform).not.toMatch(/translate\(\s*[1-9]/);
  });

  it.each([
    ['dialog animations off', { animations: { dialogs: false } }, false],
    ['reduced motion', undefined, true],
  ])('a modal, with %s', (_name, options, reduced) => {
    if (reduced) askForReducedMotion();
    renderClosed(options, true);
    const modal = openAndReadFirstFrame('.reqore-modal');
    expect(modal.style.opacity).toBe('1');
    expect(modal.style.transform).toBe('scale(1)');
  });

  it('a drawer with motion on still starts from its slide', () => {
    renderClosed(undefined);
    const drawer = openAndReadFirstFrame('.reqore-drawer-resizable');
    expect(drawer.style.opacity).toBe('0');
  });
});

describe('under reduced motion', () => {
  it('a clear button is at its resting strength in its first frame', () => {
    askForReducedMotion();
    render(
      <ReqoreUIProvider>
        <ReqoreInputClearButton show enabled />
      </ReqoreUIProvider>
    );
    const button = document.querySelector<HTMLElement>('.reqore-clear-input-button');
    expect(button).not.toBeNull();
    expect(button!.style.opacity).toBe('0.5');
  });

  it('a notification is fully drawn in its first frame', () => {
    askForReducedMotion();
    let notify: () => void = () => undefined;
    const Notifier = () => {
      const addNotification = useReqoreProperty('addNotification');
      notify = () => addNotification({ title: 'Saved', content: 'The rule was saved' });
      return null;
    };
    render(
      <ReqoreUIProvider>
        <Notifier />
      </ReqoreUIProvider>
    );
    act(() => notify());
    const notification = document.querySelector<HTMLElement>('.reqore-notification');
    expect(notification).not.toBeNull();
    expect(notification!.style.opacity).toBe('1');
  });
});
