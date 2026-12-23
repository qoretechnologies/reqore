import { act, cleanup, fireEvent, render } from '@testing-library/react';
import React, { useState } from 'react';
import {
  ReqoreContent,
  ReqoreLayoutContent,
  ReqorePanel,
  ReqoreUIProvider,
} from '../src';
import { IReqorePanelProps } from '../src/components/Panel';

const renderInUI = (node: React.ReactNode) =>
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>{node}</ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

const Rules = (props: Partial<IReqorePanelProps>) => (
  <ReqorePanel
    label='Rules'
    collapsible
    isCollapsed
    collapsedContent='3 rules, 1 paused'
    {...props}
  >
    <div className='the-rules'>Every rule</div>
  </ReqorePanel>
);

/** A section whose summary opens it: the caller keeps `isCollapsed`, in step with the panel. */
const ASection = () => {
  const [collapsed, setCollapsed] = useState(true);

  return (
    <Rules
      isCollapsed={collapsed}
      onCollapseChange={(value) => setCollapsed(!!value)}
      collapsedContent={
        <span className='the-summary' onClick={() => setCollapsed(false)}>
          3 rules, 1 paused
        </span>
      }
    />
  );
};

const summary = () => document.querySelector<HTMLElement>('.reqore-panel-collapsed-content');
const content = () => document.querySelector<HTMLElement>('.reqore-panel-content');
const titleBar = () => document.querySelector<HTMLElement>('.reqore-panel-title')!;

describe("a collapsed panel's summary", () => {
  afterEach(() => cleanup());

  test('is drawn where the content goes while the panel is collapsed, and only then', () => {
    renderInUI(<Rules />);
    expect(summary()?.textContent).toBe('3 rules, 1 paused');
    expect(content()).toBeNull();
    expect(document.querySelector('.the-rules')).toBeNull();
    cleanup();

    renderInUI(<Rules isCollapsed={false} />);
    expect(summary()).toBeNull();
    expect(content()?.textContent).toBe('Every rule');
  });

  test("is drawn in the content's frame: its padding and the caller's contentStyle", () => {
    renderInUI(<Rules isCollapsed={false} contentStyle={{ gap: '7px' }} />);
    const open = getComputedStyle(content()!);
    const frame = { left: open.paddingLeft, top: open.paddingTop, bottom: open.paddingBottom };
    cleanup();

    renderInUI(<Rules contentStyle={{ gap: '7px' }} />);
    const shut = getComputedStyle(summary()!);
    expect({ left: shut.paddingLeft, top: shut.paddingTop, bottom: shut.paddingBottom }).toEqual(
      frame
    );
    expect(Number.parseFloat(frame.left)).toBeGreaterThan(0);
    expect(summary()!.style.gap).toBe('7px');
  });

  test('keeps the title bar drawn as it is over content: its hairline under it', () => {
    renderInUI(<Rules isCollapsed={false} />);
    const open = getComputedStyle(titleBar()).borderBottomStyle;
    cleanup();

    renderInUI(<Rules />);
    expect(getComputedStyle(titleBar()).borderBottomStyle).toBe(open);
    expect(open).toBe('solid');
    cleanup();

    // a collapsed panel with nothing to say is its title alone, with no line under it
    renderInUI(<Rules collapsedContent={undefined} />);
    expect(getComputedStyle(titleBar()).borderBottomStyle).not.toBe('solid');
  });

  test("opens the panel through the caller's own click, and comes back when it is collapsed", () => {
    renderInUI(<ASection />);
    act(() => {
      fireEvent.click(document.querySelector('.the-summary')!);
    });
    expect(summary()).toBeNull();
    expect(content()?.textContent).toBe('Every rule');

    act(() => {
      fireEvent.click(document.querySelector('[aria-label="Hide"]')!);
    });
    expect(summary()?.textContent).toBe('3 rules, 1 paused');
    expect(content()).toBeNull();

    // and the summary opens it again: the caller's state followed the panel's
    act(() => {
      fireEvent.click(document.querySelector('.the-summary')!);
    });
    expect(content()?.textContent).toBe('Every rule');
  });

  test('sits beside content that stays mounted while collapsed, which stays hidden', () => {
    renderInUI(<Rules unMountContentOnCollapse={false} />);
    expect(summary()?.textContent).toBe('3 rules, 1 paused');
    expect(content()).not.toBeNull();
    expect(getComputedStyle(content()!).display).toBe('none');
  });

  test('keeps the card of a title drawn above it', () => {
    renderInUI(<Rules titlePosition='above' />);
    const card = document.querySelector<HTMLElement>('.reqore-panel-card')!;
    expect(getComputedStyle(card).display).not.toBe('none');
    expect(card.contains(summary())).toBe(true);
    cleanup();

    renderInUI(<Rules titlePosition='above' collapsedContent={undefined} />);
    expect(getComputedStyle(document.querySelector('.reqore-panel-card')!).display).toBe('none');
  });

  test('draws nothing for an empty summary', () => {
    for (const nothing of [undefined, null, false]) {
      renderInUI(<Rules collapsedContent={nothing} />);
      expect(summary()).toBeNull();
      cleanup();
    }
  });
});
