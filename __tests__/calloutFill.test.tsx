// Copyright 2026 Qore Technologies, s.r.o.
import { cleanup, render } from '@testing-library/react';
import { ReactNode } from 'react';
import {
  ReqoreCallout,
  ReqoreContent,
  ReqoreControlGroup,
  ReqoreLayoutContent,
  ReqoreUIProvider,
} from '../src';
import { IReqoreCalloutProps } from '../src/components/Callout';
import { PADDING_FROM_SIZE } from '../src/constants/sizes';

/**
 * A callout that fills its host's height (`fill`): its words at the top, and what it draws under
 * them (its children or its actions) at its bottom edge.
 */
const inProvider = (children: ReactNode) => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>{children}</ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );
  return document.querySelector<HTMLElement>('.reqore-callout')!;
};

const renderCallout = (props: Partial<IReqoreCalloutProps>) =>
  inProvider(<ReqoreCallout icon='InformationLine' label='Order sync' {...props} />);

const styleOf = (callout: HTMLElement, selector: string) =>
  getComputedStyle(callout.querySelector<HTMLElement>(selector)!);

describe('ReqoreCallout fill', () => {
  afterEach(() => cleanup());

  it("takes its host's height, as a panel's fill does", () => {
    const style = getComputedStyle(renderCallout({ fill: true, description: 'Every five minutes' }));
    expect(style.height).toBe('100%');
    expect(style.flexGrow).toBe('1');
    expect(style.boxSizing).toBe('border-box');
  });

  it('stretches its body, and puts what it draws under its words at the bottom edge', () => {
    const callout = renderCallout({
      fill: true,
      description: 'Every five minutes',
      children: <span>An author and a rating</span>,
    });
    expect(styleOf(callout, '.reqore-callout-body').alignSelf).toBe('stretch');
    expect(styleOf(callout, '.reqore-callout-content').marginTop).toBe('auto');
    // the words stay at the top
    expect(styleOf(callout, '.reqore-callout-description').marginTop).not.toBe('auto');
  });

  it('puts its row of actions at the bottom edge, with the room above it it always has', () => {
    const callout = renderCallout({
      fill: true,
      description: 'Every five minutes',
      actions: [{ label: 'Run now' }],
    });
    const row = styleOf(callout, '.reqore-callout-action-row');
    expect(row.marginTop).toBe('auto');
    expect(row.paddingTop).toBe(`${PADDING_FROM_SIZE.normal / 2}px`);
  });

  it('moves no words down: a label and a description stay where they are', () => {
    const callout = renderCallout({ fill: true, description: 'Every five minutes' });
    expect(styleOf(callout, '.reqore-callout-description').marginTop).not.toBe('auto');
    expect(styleOf(callout, '.reqore-callout-label-row').marginTop).not.toBe('auto');
  });

  it('is drawn as before without it', () => {
    const callout = renderCallout({
      description: 'Every five minutes',
      children: <span>An author and a rating</span>,
      actions: [{ label: 'Run now' }],
    });
    expect(getComputedStyle(callout).height).not.toBe('100%');
    expect(styleOf(callout, '.reqore-callout-body').alignSelf).not.toBe('stretch');
    expect(styleOf(callout, '.reqore-callout-content').marginTop).not.toBe('auto');
    expect(styleOf(callout, '.reqore-callout-action-row').marginTop).toBe(
      `${PADDING_FROM_SIZE.normal / 2}px`
    );
  });

  it('is handed on by a control group given fill, as a panel is', () => {
    const callout = inProvider(
      <ReqoreControlGroup fill>
        <ReqoreCallout label='Order sync' description='Every five minutes' />
      </ReqoreControlGroup>
    );
    // the group stretches its children itself; the callout stretches its body to match
    expect(styleOf(callout, '.reqore-callout-body').alignSelf).toBe('stretch');
    expect(callout.hasAttribute('fill')).toBe(false);
  });
});
