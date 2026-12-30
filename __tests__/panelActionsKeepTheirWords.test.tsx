// Copyright 2026 Qore Technologies, s.r.o.
import { fireEvent, render, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ReqoreControlGroup, ReqorePanel, ReqoreUIProvider } from '../src';
import type { IReqorePanelProps } from '../src/components/Panel';

/**
 * jsdom lays nothing out, so widths are modelled: a button is 30px and 10px a letter of its words, a bar is `room`.
 */
let room = 0;

/** What a button says: it holds its words three times, two of them hidden copies for its animation. */
const said = (button: Element): string =>
  button.querySelector('.reqore-button-text-content:not([aria-hidden])')?.textContent ?? '';

const widthOf = (element: Element): number =>
  element.classList.contains('reqore-button')
    ? 30 + 10 * said(element).length
    : room;

beforeEach(() => {
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
    const width = widthOf(this);

    return { width, height: 30, top: 0, left: 0, right: width, bottom: 30 } as DOMRect;
  });
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(() => room);
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(function (this: HTMLElement) {
    return widthOf(this);
  });
});

afterEach(() => {
  vi.restoreAllMocks();
});

const panel = (props: IReqorePanelProps) => (
  <ReqoreUIProvider>
    <ReqorePanel {...props}>Body</ReqorePanel>
  </ReqoreUIProvider>
);
const foot = (container: HTMLElement) =>
  container.querySelector<HTMLElement>('.reqore-panel-bottom-actions')!;
const wordsOf = (bar: HTMLElement) =>
  Array.from(bar.querySelectorAll('.reqore-button')).map((button) =>
    button.classList.contains('reqore-control-group-overflow') ? '⋯' : said(button)
  );

const replace = { label: 'Replace', icon: 'RefreshLine' } as const;
const copy = { label: 'Duplicate', icon: 'FileCopyLine' } as const;
const next = { label: 'Next', icon: 'ArrowRightLine', intent: 'info', position: 'right' } as const;
const remove = { label: 'Delete', icon: 'DeleteBinLine', intent: 'danger', position: 'right' } as const;

describe('a panel\'s foot, measured', () => {
  it('keeps the words of what fits and leaves nothing it measured with on the page', () => {
    room = 390;
    const { container } = render(panel({ bottomActions: [replace] }));

    expect(wordsOf(foot(container))).toEqual(['Replace']);
    expect(container.querySelector('.reqore-panel-actions-probe')).toBeNull();
  });

  it('stacks three that do not fit, the main one on top and Delete last, and stops when their words are shorter', () => {
    room = 200;
    const { container, rerender } = render(panel({ bottomActions: [replace, next, remove] }));

    expect(foot(container).dataset.stacked).toBe('true');
    expect(wordsOf(foot(container))).toEqual(['Next', 'Replace', 'Delete']);

    rerender(panel({ bottomActions: [{ ...replace, label: 'A' }, { ...next, label: 'B' }] }));
    expect(foot(container).dataset.stacked).toBeUndefined();
    expect(wordsOf(foot(container))).toEqual(['A', 'B']);
  });

  it('puts the plain ones of four in one menu, whichever side they are on', () => {
    room = 300;
    const { container } = render(
      panel({ bottomActions: [replace, next, { ...copy, position: 'right' }, remove] })
    );

    expect(wordsOf(foot(container))).toEqual(['⋯', 'Next', 'Delete']);
  });

  it('with no room leaves the main one and the menu, which has the destructive one last, set apart', async () => {
    room = 130;
    const { container } = render(
      panel({ bottomActions: [remove, replace, next, { ...copy, position: 'right' }] })
    );

    expect(wordsOf(foot(container)).sort()).toEqual(['Next', '⋯']);
    fireEvent.click(foot(container).querySelector('.reqore-control-group-overflow')!);
    await waitFor(() =>
      expect(wordsOf(document.querySelector<HTMLElement>('.reqore-popover-content')!)).toEqual([
        'Replace',
        'Duplicate',
        'Delete',
      ])
    );
    expect(document.querySelector('.reqore-popover-content .reqore-menu-divider')).toBeTruthy();
  });

  it('answers a label that changes while it runs', () => {
    room = 200;
    const saving = (label: string) =>
      panel({ bottomActions: [{ label: 'Close' }, { ...next, label }] });
    const { container, rerender } = render(saving('Save'));

    expect(foot(container).dataset.stacked).toBeUndefined();
    rerender(saving('Saving the order'));
    expect(foot(container).dataset.stacked).toBe('true');
    rerender(saving('Save'));
    expect(foot(container).dataset.stacked).toBeUndefined();
  });
});

describe('a panel\'s title bar, measured', () => {
  it('draws the main action with its words and a plain one as its icon, its words its name', () => {
    room = 200;
    const { container } = render(
      panel({
        actions: [
          { label: 'Settings', icon: 'Settings3Line' },
          { label: 'Run', icon: 'PlayLine', intent: 'info' },
          { label: 'Delete', icon: 'DeleteBinLine', intent: 'danger' },
        ],
      })
    );
    const bar = container.querySelector<HTMLElement>('.reqore-panel-title')!;

    expect(wordsOf(bar)).toEqual(['', 'Run', 'Delete']);
    expect(bar.querySelector('.reqore-button')!.getAttribute('aria-label')).toBe('Settings');
  });

  it('keeps the focus on an action whose words go and come back, and as the menu does', () => {
    const run = { label: 'Run', icon: 'PlayLine', intent: 'info' } as const;
    const bar = (settings: string) =>
      panel({ actions: [replace, copy, { label: settings, icon: 'Settings3Line' }, run] });
    const { container, rerender } = render(bar('Settings'));
    const title = () => container.querySelector<HTMLElement>('.reqore-panel-title')!;
    const at = (width: number) => {
      room = width;
      // another label, so the bar is decided again: jsdom has no ResizeObserver
      rerender(bar(`Settings${' '.repeat(width % 7)}`));
    };

    at(601);
    expect(wordsOf(title())).toEqual(['Replace', 'Duplicate', expect.stringMatching('Settings'), 'Run']);
    const [first, , , last] = Array.from(title().querySelectorAll<HTMLElement>('.reqore-button'));

    first.focus();
    at(212);
    expect(wordsOf(title())).toEqual(['', '', '', 'Run']);
    expect(document.activeElement).toBe(first);
    at(601);
    expect(said(first)).toBe('Replace');
    expect(document.activeElement).toBe(first);

    last.focus();
    at(145);
    expect(wordsOf(title())).toContain('⋯');
    expect(document.activeElement).toBe(last);
    at(601);
    expect(wordsOf(title())).not.toContain('⋯');
    expect(document.activeElement).toBe(last);
  });

  it('hands the focus of an action that goes into the menu to the menu, and takes it from nothing else', () => {
    const bar = (settings: string) =>
      panel({
        actions: [
          replace,
          copy,
          { label: settings, icon: 'Settings3Line' },
          { label: 'Run', icon: 'PlayLine', intent: 'info' },
        ],
      });
    const { container, rerender } = render(bar('Settings'));
    const title = () => container.querySelector<HTMLElement>('.reqore-panel-title')!;
    const narrow = (from: () => HTMLElement | undefined) => {
      room = 601;
      rerender(bar('Settings'));
      expect(wordsOf(title())).not.toContain('⋯');
      (document.activeElement as HTMLElement).blur();
      from()?.focus();
      room = 145;
      rerender(bar('Settings '));
      expect(wordsOf(title())).toContain('⋯');
    };

    narrow(() => Array.from(title().querySelectorAll<HTMLElement>('.reqore-button'))[2]);
    expect(document.activeElement).toBe(title().querySelector('.reqore-control-group-overflow'));

    narrow(() => undefined);
    expect(document.activeElement).toBe(document.body);
  });

  it('keeps the words of a group with `responsive: false`, as it does of an action', () => {
    room = 200;
    const bar = (responsive?: false) => {
      const { container, unmount } = render(
        panel({
          actions: [
            { responsive, group: [{ label: 'Browse', icon: 'TableLine' }, { icon: 'AddLine' }] },
            { label: 'Settings', icon: 'Settings3Line' },
            { label: 'Run', icon: 'PlayLine', intent: 'info' },
          ],
        })
      );
      const words = wordsOf(container.querySelector<HTMLElement>('.reqore-panel-title')!);
      unmount();
      return words;
    };

    expect(bar()).not.toContain('Browse');
    expect(bar(false)).toContain('Browse');
  });
});

describe('a control group told what is in its menu (`folded`)', () => {
  it('folds those children and no other, and none where told of none', () => {
    room = 10;
    const group = (folded: number[]) => (
      <ReqoreUIProvider>
        <ReqoreControlGroup responsive folded={folded}>
          {null}
          <span>first</span>
          <span>second</span>
          <span>third</span>
        </ReqoreControlGroup>
      </ReqoreUIProvider>
    );
    const { container, rerender } = render(group([1]));
    const row = () => container.querySelector<HTMLElement>('.reqore-control-group')!;

    expect(row().textContent).toBe('firstthird');
    expect(row().querySelectorAll('.reqore-control-group-overflow')).toHaveLength(1);
    rerender(group([]));
    expect(row().textContent).toBe('firstsecondthird');
    expect(row().querySelector('.reqore-control-group-overflow')).toBeNull();
  });

  it('lists them in the order given, those set apart last, under a line', async () => {
    room = 10;
    const { container } = render(
      <ReqoreUIProvider>
        <ReqoreControlGroup responsive folded={[2, 0, 1]} foldedApart={[0]}>
          <span>delete</span>
          <span>copy</span>
          <span>save</span>
        </ReqoreControlGroup>
      </ReqoreUIProvider>
    );

    fireEvent.click(container.querySelector('.reqore-control-group-overflow')!);
    await waitFor(() =>
      expect(document.querySelector('.reqore-popover-content')?.textContent).toBe('savecopydelete')
    );
    expect(document.querySelectorAll('.reqore-popover-content .reqore-spacer')).toHaveLength(1);
  });
});
