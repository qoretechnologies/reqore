// Copyright 2026 Qore Technologies, s.r.o.
/**
 * Two things a reader saw cut or crowded:
 *
 * - A title inside its panel's corner (in a visual review: the panel's label sat too close to its
 *   border radius). A title bar was padded by its size's step (6px for
 *   a small panel) while the corner was the theme's 14px, so the title started 7px in, under the
 *   curve. A container's label now starts at least its corner's radius in (`clearCorner`),
 *   except one its top padding sets well below the edge, as a card's is: that one keeps its step
 *   inside the curve, which takes less, so a card under a big corner keeps its own width.
 * - A confirmation's warning cut mid-sentence (an order's Retry: "If ReleaseSupplierPayment
 *   had already done part of its…"). A modal's description was clamped to a panel's two lines; a
 *   dialog's message is now shown whole, and scrolls in its own box only past half the screen.
 */
import { render, screen } from '@testing-library/react';
import { noop } from 'lodash';
import React from 'react';
import { describe, expect, test } from 'vitest';
import {
  ReqoreAccordion,
  ReqoreCallout,
  ReqoreCollection,
  ReqoreContent,
  ReqoreDrawer,
  ReqoreFeatureCard,
  ReqoreLayoutContent,
  ReqorePanel,
  ReqoreStatistic,
  ReqoreUIProvider,
  useReqoreProperty,
} from '../src';
import { clearCorner, PADDING_FROM_SIZE } from '../src/constants/sizes';
import { IReqoreTheme } from '../src/constants/theme';

const ROUND_PANELS: Partial<IReqoreTheme> = { panel: { radius: 14 } };

const Wrapper = ({
  theme,
  children,
}: {
  theme?: Partial<IReqoreTheme>;
  children: React.ReactNode;
}) => (
  <ReqoreUIProvider theme={theme}>
    <ReqoreLayoutContent>
      <ReqoreContent>{children}</ReqoreContent>
    </ReqoreLayoutContent>
  </ReqoreUIProvider>
);

const style = (selector: string) => getComputedStyle(document.querySelector(selector)!);

describe('clearCorner', () => {
  test('a padding past the corner is kept, one inside it grows to the corner', () => {
    expect(clearCorner(24, 14, 1)).toBe(24);
    expect(clearCorner(6, 14, 1)).toBe(13);
    expect(clearCorner(6, 14)).toBe(14);
    expect(clearCorner(6, 0)).toBe(6);
  });

  test('a label set down from the edge keeps a quarter of its corner inside the curve, not the whole radius', () => {
    // a feature card padded 24px under a massive corner: the curve no longer reaches 24px down
    expect(clearCorner(24, 36, 1, { top: 24, gap: 8 })).toBe(24);
    // a statistic padded 9px down and 15px in: 32px keeps a quarter of the 35px curve (8.75px)
    // inside it, where its 3px step put its words against the curve at 17px
    expect(clearCorner(15, 36, 1, { top: 9, gap: 3 })).toBe(32);
    // a small corner keeps the step, where that is more than a quarter of it (6px against 3.25px)
    expect(clearCorner(6, 14, 1, { top: 8, gap: 6 })).toBe(9);
    // a top within its step of the edge (a panel's title) still clears the whole radius
    expect(clearCorner(6, 14, 1, { top: 6, gap: 6 })).toBe(13);
    // a top below the curve needs only its padding
    expect(clearCorner(9, 13, 0, { top: 14, gap: 3 })).toBe(9);
  });
});

describe("a container's label clears its corner", () => {
  test("a small panel's title bar and bottom actions start past a 14px corner", () => {
    render(
      <Wrapper theme={ROUND_PANELS}>
        <ReqorePanel size='small' label='Weekly revenue' bottomActions={[{ label: 'Open' }]}>
          Body
        </ReqorePanel>
      </Wrapper>
    );

    // Inside the 1px border: 13px of padding puts the title 14px from the panel's edge — and the
    // content and the bottom actions with it, so the panel has one left edge.
    expect(style('.reqore-panel-title').paddingLeft).toBe('13px');
    expect(style('.reqore-panel-title').paddingRight).toBe('13px');
    expect(style('.reqore-panel-content').paddingLeft).toBe('13px');
    expect(style('.reqore-panel-content').paddingRight).toBe('13px');
    expect(style('.reqore-panel-bottom-actions').paddingLeft).toBe('13px');
    // The vertical padding is still the size's.
    expect(style('.reqore-panel-title').paddingTop).toBe(`${PADDING_FROM_SIZE.small}px`);
  });

  test('a flat panel, with no border, pads its title the whole radius', () => {
    render(
      <Wrapper theme={ROUND_PANELS}>
        <ReqorePanel size='small' flat label='Weekly revenue'>
          Body
        </ReqorePanel>
      </Wrapper>
    );

    expect(style('.reqore-panel-title').paddingLeft).toBe('14px');
  });

  test('a radiusSize corner is cleared as the theme one is', () => {
    render(
      <Wrapper>
        <ReqorePanel size='normal' radiusSize='huge' label='Weekly revenue'>
          Body
        </ReqorePanel>
      </Wrapper>
    );

    expect(style('.reqore-panel-title').paddingLeft).toBe('25px');
  });

  test("a panel whose padding already clears its corner keeps it, as does one that isn't rounded", () => {
    render(
      <Wrapper>
        <ReqorePanel size='normal' label='Default corner'>
          Body
        </ReqorePanel>
        <ReqorePanel size='small' rounded={false} radiusSize='huge' label='Square'>
          Body
        </ReqorePanel>
      </Wrapper>
    );

    const [rounded, square] = Array.from(document.querySelectorAll('.reqore-panel-title'));
    expect(getComputedStyle(rounded).paddingLeft).toBe(`${PADDING_FROM_SIZE.normal}px`);
    expect(getComputedStyle(square).paddingLeft).toBe(`${PADDING_FROM_SIZE.small}px`);
    const [roundedContent] = Array.from(document.querySelectorAll('.reqore-panel-content'));
    expect(getComputedStyle(roundedContent).paddingLeft).toBe(`${PADDING_FROM_SIZE.normal}px`);
  });

  test('a panel with no surface and no edge draws no corner, and keeps its title flush', () => {
    render(
      <Wrapper theme={ROUND_PANELS}>
        <ReqorePanel size='small' flat transparent label='Bare'>
          Body
        </ReqorePanel>
      </Wrapper>
    );

    expect(style('.reqore-panel-title').paddingLeft).toBe('0px');
  });

  test('padded={false} still leaves the content flush', () => {
    render(
      <Wrapper theme={ROUND_PANELS}>
        <ReqorePanel size='small' padded={false} label='Photo'>
          Body
        </ReqorePanel>
      </Wrapper>
    );

    expect(parseFloat(style('.reqore-panel-content').paddingLeft) || 0).toBe(0);
    expect(style('.reqore-panel-title').paddingLeft).toBe('13px');
  });

  test("an accordion's headers start past its corner", () => {
    render(
      <Wrapper theme={ROUND_PANELS}>
        <ReqoreAccordion
          size='small'
          items={[
            { label: 'First', content: 'One' },
            { label: 'Second', content: 'Two' },
          ]}
        />
      </Wrapper>
    );

    const headers = Array.from(document.querySelectorAll('.reqore-accordion-header'));
    expect(headers).toHaveLength(2);
    // Every header alike, so the ones between the corners line up with the first and the last.
    headers.forEach((header) => expect(getComputedStyle(header).paddingLeft).toBe('13px'));
    // The body is indented to the header's text, and moves in by as much as the header did
    // (13px against the small size's 9px): 6 × 4.6 + 4.
    const body = document.querySelector('.reqore-accordion-content')!;
    expect(parseFloat(getComputedStyle(body).paddingLeft)).toBeCloseTo(6 * 4.6 + 4, 5);
  });

  test("a callout's padded sides clear its corner, and 'vertical' keeps them flush", () => {
    render(
      <Wrapper theme={ROUND_PANELS}>
        <ReqoreCallout size='micro' label='Micro' accentPosition='top' />
        <ReqoreCallout size='micro' label='Vertical only' padded='vertical' accentPosition='top' />
        <ReqoreCallout size='micro' radiusSize='massive' label='Massive corner' />
      </Wrapper>
    );

    const [padded, vertical, massive] = Array.from(document.querySelectorAll('.reqore-callout'));
    // 9px down and the 5px strip: the label starts under the 13px curve, so its own 9px is clear
    expect(getComputedStyle(padded).paddingLeft).toBe('9px');
    expect(getComputedStyle(padded).paddingRight).toBe('9px');
    expect(getComputedStyle(vertical).paddingLeft).toBe('0px');
    // 7.5px down in a 35px corner, a quarter of the corner inside the curve is past its end: the
    // whole radius
    expect(getComputedStyle(massive).paddingLeft).toBe('35px');
    expect(getComputedStyle(massive).paddingRight).toBe('35px');
  });

  test("a statistic's padded sides clear a radiusSize far above its padding", () => {
    render(
      <Wrapper>
        <ReqoreStatistic
          rounded
          flat={false}
          size='small'
          radiusSize='massive'
          paddingSize='micro'
          label='Orders'
          value={12}
        />
      </Wrapper>
    );

    // The massive corner is 36px, less the 1px border; the micro padding (3 × 5) was 15px. Set
    // 9px down, the label keeps a quarter of the corner inside the curve at 32px.
    expect(style('.reqore-statistic').paddingLeft).toBe('32px');
  });

  test('a card keeps its own padding, and its width, under a corner far above it', () => {
    render(
      <Wrapper>
        {(['normal', 'huge', 'massive'] as const).map((radiusSize) => (
          <ReqoreFeatureCard
            key={radiusSize}
            radiusSize={radiusSize}
            label='Fast'
            description='Ships in a day.'
          />
        ))}
      </Wrapper>
    );

    // 24px down, the curve of a 26px or 36px corner does not reach the card's 24px sides
    Array.from(document.querySelectorAll('.reqore-feature-card')).forEach((card) => {
      expect(getComputedStyle(card).paddingLeft).toBe('24px');
      expect(getComputedStyle(card).paddingRight).toBe('24px');
    });
  });
});

describe('a stacked collection', () => {
  test("takes the theme's corner, and its rows clear it", () => {
    render(
      <Wrapper theme={ROUND_PANELS}>
        <ReqoreCollection
          stacked
          showAs='list'
          items={[
            { label: 'Orders', flat: true },
            { label: 'Refunds', flat: true },
          ]}
        />
      </Wrapper>
    );

    expect(style('.reqore-collection-content').borderRadius).toBe('14px');
    const titles = Array.from(
      document.querySelectorAll('.reqore-collection-item > .reqore-panel-title')
    );
    expect(titles).toHaveLength(2);
    // A flat row has no border of its own, so its title is padded the whole corner — and its
    // body with it.
    titles.forEach((title) => expect(getComputedStyle(title).paddingLeft).toBe('14px'));
    Array.from(document.querySelectorAll('.reqore-collection-item > .reqore-panel-content')).forEach(
      (content) => expect(getComputedStyle(content).paddingLeft).toBe('14px')
    );
  });

  test('keeps its 10px corner where the theme names none', () => {
    render(
      <Wrapper>
        <ReqoreCollection stacked showAs='list' items={[{ label: 'Orders' }]} />
      </Wrapper>
    );

    expect(style('.reqore-collection-content').borderRadius).toBe('10px');
    // A row is flat (no border of its own), so its title is padded the whole corner.
    expect(style('.reqore-collection-item > .reqore-panel-title').paddingLeft).toBe('10px');
  });
});

const LONG =
  'If ReleaseSupplierPayment had already done part of its work before it failed, such as ' +
  'sending a payment or creating a shipment, that part may happen again.';

const AsksToRetry = () => {
  const confirmAction = useReqoreProperty('confirmAction');
  React.useEffect(() => {
    confirmAction({ title: 'Retry this order?', description: LONG, onConfirm: noop });
  }, [confirmAction]);
  return null;
};

describe('a modal shows its whole description', () => {
  test('a confirmation is not clamped, and scrolls in its own box only past half the screen', () => {
    render(
      <Wrapper>
        <AsksToRetry />
      </Wrapper>
    );

    const description = screen.getByText(LONG);
    expect(description).toHaveClass('reqore-panel-title-description');
    const shown = getComputedStyle(description);
    expect(shown.webkitLineClamp || 'none').toBe('none');
    expect(shown.maxHeight).toBe('50vh');
    expect(shown.overflowY).toBe('auto');
    // Not clamped, so it is not a "tap to read the rest" control either.
    expect(description).not.toHaveAttribute('role', 'button');
  });

  test("a drawer's description keeps a panel's clamp of two lines", () => {
    render(
      <Wrapper>
        <ReqoreDrawer isOpen label='Order' description={LONG}>
          Body
        </ReqoreDrawer>
      </Wrapper>
    );

    const shown = getComputedStyle(screen.getByText(LONG));
    expect(shown.webkitLineClamp).toBe('2');
    expect(shown.maxHeight).not.toBe('50vh');
  });
});
