// Copyright 2026 Qore Technologies, s.r.o.
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import {
  ReqoreContent,
  ReqoreDrawer,
  ReqoreLayoutContent,
  ReqoreModal,
  ReqoreUIProvider,
} from '../src';
import { IReqoreModalProps } from '../src/components/Modal';
import { IReqoreOptions } from '../src/containers/UIProvider';

/**
 * An open drawer or modal holding the page under it still (`lockPageScroll`, and the provider's
 * `options.drawers.lockPageScroll`).
 */
interface IDialog extends Partial<Omit<IReqoreModalProps, 'position'>> {
  key: string;
  modal?: boolean;
}

const tree = (dialogs: IDialog[], options?: IReqoreOptions) => (
  <ReqoreUIProvider options={{ animations: { dialogs: false }, ...options }}>
    <ReqoreLayoutContent>
      <ReqoreContent>
        {dialogs.map(({ key, modal, ...props }) =>
          modal ? (
            <ReqoreModal key={key} label={key} isOpen {...props}>
              {key}
            </ReqoreModal>
          ) : (
            <ReqoreDrawer key={key} label={key} isOpen {...props}>
              {key}
            </ReqoreDrawer>
          )
        )}
      </ReqoreContent>
    </ReqoreLayoutContent>
  </ReqoreUIProvider>
);

const pageHeld = () => document.documentElement.style.overflow === 'hidden';

describe('a drawer that holds the page still', () => {
  afterEach(() => {
    cleanup();
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
  });

  it('holds it while open, and gives back what the page said when it closes', () => {
    // body's overflow is the page's here: body is left a box that does not scroll, unclipped
    document.body.style.overflow = 'auto';
    const { rerender } = render(tree([{ key: 'Filters', lockPageScroll: true }]));
    expect(pageHeld()).toBe(true);
    expect(document.body.style.overflow).toBe('visible');
    rerender(tree([{ key: 'Filters', lockPageScroll: true, isOpen: false }]));
    expect(document.documentElement.style.overflow).toBe('');
    expect(document.body.style.overflow).toBe('auto');
  });

  it('holds body too where the page scrolls inside it', () => {
    document.documentElement.style.overflow = 'clip';
    document.body.style.overflow = 'auto';
    const { rerender } = render(tree([{ key: 'Filters', lockPageScroll: true }]));
    expect(document.body.style.overflow).toBe('hidden');
    rerender(tree([{ key: 'Filters', lockPageScroll: true, isOpen: false }]));
    expect(document.documentElement.style.overflow).toBe('clip');
    expect(document.body.style.overflow).toBe('auto');
  });

  it('holds nothing by default', () => {
    render(tree([{ key: 'Filters' }, { key: 'Details', modal: true }]));
    expect(pageHeld()).toBe(false);
  });

  it('takes the provider default, and a drawer of its own word wins', () => {
    const { rerender } = render(tree([{ key: 'Filters' }], { drawers: { lockPageScroll: true } }));
    expect(pageHeld()).toBe(true);
    rerender(
      tree([{ key: 'Filters', lockPageScroll: false }], { drawers: { lockPageScroll: true } })
    );
    expect(pageHeld()).toBe(false);
  });

  it('is counted: the page moves again only when the last one lets go', () => {
    const both = [
      { key: 'Filters', lockPageScroll: true },
      { key: 'Details', lockPageScroll: true, modal: true },
    ];
    const { rerender } = render(tree(both));
    expect(pageHeld()).toBe(true);
    rerender(tree([both[0], { ...both[1], isOpen: false }]));
    expect(pageHeld()).toBe(true);
    rerender(tree([{ ...both[0], isOpen: false }, { ...both[1], isOpen: false }]));
    expect(pageHeld()).toBe(false);
  });

  it('lets go while a hidable drawer is hidden, and holds again when it is shown', () => {
    render(tree([{ key: 'Filters', lockPageScroll: true, hidable: true }]));
    expect(pageHeld()).toBe(true);
    const hide = document.querySelector<HTMLElement>('[aria-label="Hide"]')!;
    act(() => {
      fireEvent.click(hide);
    });
    expect(pageHeld()).toBe(false);
    act(() => {
      fireEvent.click(document.querySelector<HTMLElement>('[aria-label="Show"]')!);
    });
    expect(pageHeld()).toBe(true);
  });

  it('lets go when it is taken off the page open', () => {
    const { unmount } = render(tree([{ key: 'Filters', lockPageScroll: true }]));
    expect(pageHeld()).toBe(true);
    unmount();
    expect(pageHeld()).toBe(false);
  });
});
