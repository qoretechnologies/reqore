import { createRef } from 'react';
import { fireEvent, render } from '@testing-library/react';
import {
  ReqoreContent,
  ReqoreFadeScroller,
  ReqoreLayoutContent,
  ReqoreTag,
  ReqoreUIProvider,
} from '../src';

const Chips = () => (
  <>
    <ReqoreTag label='order-sync' />
    <ReqoreTag label='invoice-export' />
    <ReqoreTag label='partner-recon' />
  </>
);

/*
 * jsdom reports every layout measurement as 0, so nothing overflows on its own and
 * the metrics have to be stated outright (see `setMetrics`). The gradients live on
 * `::before` / `::after`, which jsdom does not compute — but WHICH edge fades is
 * carried by a class on the wrapper, and that is plain DOM. So the decision is
 * assertable here even though the paint is not; the browser story tests cover how
 * it actually looks.
 */
const mount = (node: React.ReactNode) =>
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>{node}</ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

const wrapper = () => document.querySelector('.reqore-fade-scroller') as HTMLElement;
const content = () => document.querySelector('.reqore-fade-scroller-content') as HTMLElement;

test('Renders <FadeScroller /> with its class hooks and children', () => {
  mount(
    <ReqoreFadeScroller>
      <Chips />
    </ReqoreFadeScroller>
  );

  expect(document.querySelectorAll('.reqore-fade-scroller').length).toBe(1);
  expect(document.querySelectorAll('.reqore-fade-scroller-content').length).toBe(1);
  expect(document.querySelectorAll('.reqore-tag').length).toBe(3);
});

test('Hands out the wrapper and scroll viewport separately and clears both refs on unmount', () => {
  const outerRef = createRef<HTMLDivElement>();
  const contentRef = vi.fn();
  const { unmount } = mount(
    <ReqoreFadeScroller ref={outerRef} contentRef={contentRef}>
      <Chips />
    </ReqoreFadeScroller>
  );
  expect(outerRef.current).toBe(wrapper());
  expect(contentRef).toHaveBeenLastCalledWith(content());
  unmount();
  expect(outerRef.current).toBeNull();
  expect(contentRef).toHaveBeenLastCalledWith(null);
});

test('Renders <FadeScroller /> as a single non-wrapping scrollable row', () => {
  mount(
    <ReqoreFadeScroller>
      <Chips />
    </ReqoreFadeScroller>
  );

  const style = getComputedStyle(content());

  expect(style.display).toBe('flex');
  expect(style.flexWrap).toBe('nowrap');
  expect(style.overflowX).toBe('auto');
  expect(style.overflowY).toBe('hidden');
});

test('Renders <FadeScroller /> with a custom className merged in', () => {
  mount(
    <ReqoreFadeScroller className='my-rail'>
      <Chips />
    </ReqoreFadeScroller>
  );

  expect(wrapper().classList.contains('my-rail')).toBe(true);
  expect(wrapper().classList.contains('reqore-fade-scroller')).toBe(true);
});

test('Renders <FadeScroller /> with each gap size', () => {
  // the shared GAP_FROM_SIZE scale, so a change to it fails here rather than silently
  const gaps: [string, string][] = [
    ['tiny', '1px'],
    ['small', '3px'],
    ['normal', '5px'],
    ['big', '18px'],
    ['huge', '30px'],
  ];

  gaps.forEach(([gapSize, expected]) => {
    const { unmount } = mount(
      <ReqoreFadeScroller gapSize={gapSize as any}>
        <Chips />
      </ReqoreFadeScroller>
    );

    expect(getComputedStyle(content()).gap).toBe(expected);

    unmount();
  });
});

test('Renders <FadeScroller /> with a gap in px, which wins over gapSize', () => {
  const { unmount } = mount(
    <ReqoreFadeScroller gap={12} gapSize='big'>
      <Chips />
    </ReqoreFadeScroller>
  );

  expect(getComputedStyle(content()).gap).toBe('12px');
  unmount();

  // a gap of 0 is a gap, not "no gap given"; a negative one is none
  [
    [0, '0px'],
    [-4, '0px'],
  ].forEach(([gap, expected]) => {
    const { unmount: unmountOne } = mount(
      <ReqoreFadeScroller gap={gap as number}>
        <Chips />
      </ReqoreFadeScroller>
    );

    expect(getComputedStyle(content()).gap).toBe(expected);
    unmountOne();
  });
});

test("A marquee's loop keeps a gap in px, between its items and between its two copies", () => {
  mount(
    <ReqoreFadeScroller marquee gap={12}>
      <Chips />
    </ReqoreFadeScroller>
  );

  document.querySelectorAll('.reqore-fade-scroller-marquee-group').forEach((group) => {
    expect(getComputedStyle(group).gap).toBe('12px');
    expect(getComputedStyle(group).paddingRight).toBe('12px');
  });
});

test("Fills its host's height with fill, and its row takes that height", () => {
  mount(
    <ReqoreFadeScroller fill>
      <Chips />
    </ReqoreFadeScroller>
  );

  const outer = getComputedStyle(wrapper());
  const row = getComputedStyle(content());

  expect(outer.height).toBe('100%');
  expect(outer.flexGrow).toBe('1');
  expect(outer.minHeight).toBe('0px');
  expect(outer.display).toBe('flex');
  expect(outer.flexDirection).toBe('column');
  expect(row.flexGrow).toBe('1');
  expect(row.minHeight).toBe('0px');
  // a prop of its own, never an attribute on its element
  expect(wrapper().hasAttribute('fill')).toBe(false);
});

test('Is as tall as its row without fill', () => {
  mount(
    <ReqoreFadeScroller>
      <Chips />
    </ReqoreFadeScroller>
  );

  expect(getComputedStyle(wrapper()).height).not.toBe('100%');
  expect(getComputedStyle(wrapper()).display).not.toBe('flex');
  expect(getComputedStyle(content()).flexGrow).not.toBe('1');
});

test('Renders <FadeScroller /> aligned per verticalAlign', () => {
  mount(
    <ReqoreFadeScroller verticalAlign='flex-end'>
      <Chips />
    </ReqoreFadeScroller>
  );

  expect(getComputedStyle(content()).alignItems).toBe('flex-end');
});

/* Plain divs rather than tags for the two rigid cases: `ReqoreTag` pins its own
   `flex-shrink: 0`, so it looks identical either way and would prove nothing. A bare
   div sits on the flex default (`0 1 auto`), which the `& > *` rule visibly overrides. */
test('Renders <FadeScroller /> rigid by default so children keep their width', () => {
  mount(
    <ReqoreFadeScroller>
      <div>order-sync</div>
    </ReqoreFadeScroller>
  );

  const child = content().firstElementChild as HTMLElement;

  expect(getComputedStyle(child).flexGrow).toBe('0');
  expect(getComputedStyle(child).flexShrink).toBe('0');
});

test('Renders <FadeScroller /> with rigid off, leaving children their own flex', () => {
  mount(
    <ReqoreFadeScroller rigid={false}>
      <div>order-sync</div>
    </ReqoreFadeScroller>
  );

  const child = content().firstElementChild as HTMLElement;

  // no `& > *` override, so the child is back on the flex default and can shrink
  expect(getComputedStyle(child).flexShrink).not.toBe('0');
});

test('Renders <FadeScroller /> fluid by default', () => {
  mount(
    <ReqoreFadeScroller>
      <Chips />
    </ReqoreFadeScroller>
  );

  expect(getComputedStyle(wrapper()).width).toBe('100%');
});

test('Renders <FadeScroller /> sized to its content when not fluid', () => {
  mount(
    <ReqoreFadeScroller fluid={false}>
      <Chips />
    </ReqoreFadeScroller>
  );

  expect(getComputedStyle(wrapper()).width).toBe('auto');
});

test('Renders <FadeScroller /> with an intent', () => {
  mount(
    <ReqoreFadeScroller intent='danger'>
      <Chips />
    </ReqoreFadeScroller>
  );

  // the fade itself lives on ::before / ::after and is asserted in the browser
  // story test; here we only guard that an intent doesn't break the render
  expect(document.querySelectorAll('.reqore-fade-scroller').length).toBe(1);
  expect(document.querySelectorAll('.reqore-tag').length).toBe(3);
});

test('Renders <FadeScroller /> with a customTheme', () => {
  mount(
    <ReqoreFadeScroller customTheme={{ main: '#1d3b2a' }}>
      <Chips />
    </ReqoreFadeScroller>
  );

  expect(document.querySelectorAll('.reqore-fade-scroller').length).toBe(1);
});

test('Renders <FadeScroller /> with a tooltip', () => {
  mount(
    <ReqoreFadeScroller tooltip='Scroll sideways for the rest'>
      <Chips />
    </ReqoreFadeScroller>
  );

  expect(document.querySelectorAll('.reqore-fade-scroller').length).toBe(1);
  expect(document.querySelectorAll('.reqore-tag').length).toBe(3);
});

/*
 * Which edges fade.
 *
 * The component measures the scroll box and toggles a class per edge; the class is
 * what the gradient's opacity hangs off. jsdom has no layout, so state the metrics
 * and fire the scroll event the component already listens for.
 */

const setMetrics = (
  element: HTMLElement,
  { scrollLeft = 0, clientWidth = 500, scrollWidth = 2000 } = {}
) => {
  Object.defineProperty(element, 'clientWidth', { value: clientWidth, configurable: true });
  Object.defineProperty(element, 'scrollWidth', { value: scrollWidth, configurable: true });
  Object.defineProperty(element, 'scrollLeft', {
    value: scrollLeft,
    configurable: true,
    writable: true,
  });
  fireEvent.scroll(element);
};

const fades = () => ({
  left: wrapper().classList.contains('reqore-fade-scroller-fade-left'),
  right: wrapper().classList.contains('reqore-fade-scroller-fade-right'),
});

test('Fades only the right edge at the start of an overflowing row', () => {
  mount(
    <ReqoreFadeScroller>
      <Chips />
    </ReqoreFadeScroller>
  );
  setMetrics(content(), { scrollLeft: 0 });

  // Nothing is hidden to the left yet, everything past the viewport is to the right.
  expect(fades()).toEqual({ left: false, right: true });
});

test('Fades both edges in the middle of an overflowing row', () => {
  mount(
    <ReqoreFadeScroller>
      <Chips />
    </ReqoreFadeScroller>
  );
  setMetrics(content(), { scrollLeft: 700 });

  expect(fades()).toEqual({ left: true, right: true });
});

test('Fades only the left edge at the end of an overflowing row', () => {
  mount(
    <ReqoreFadeScroller>
      <Chips />
    </ReqoreFadeScroller>
  );
  setMetrics(content(), { scrollLeft: 1500 });

  expect(fades()).toEqual({ left: true, right: false });
});

test('Fades neither edge when the row fits', () => {
  mount(
    <ReqoreFadeScroller>
      <Chips />
    </ReqoreFadeScroller>
  );
  setMetrics(content(), { scrollLeft: 0, clientWidth: 500, scrollWidth: 500 });

  // A row with nothing out of view must not advertise that there is more.
  expect(fades()).toEqual({ left: false, right: false });
});

test('Fades neither edge with fade={false}, even while overflowing', () => {
  mount(
    <ReqoreFadeScroller fade={false}>
      <Chips />
    </ReqoreFadeScroller>
  );
  setMetrics(content(), { scrollLeft: 700 });

  expect(fades()).toEqual({ left: false, right: false });
});

test('Stops fading once a row that overflowed no longer does', () => {
  mount(
    <ReqoreFadeScroller>
      <Chips />
    </ReqoreFadeScroller>
  );
  setMetrics(content(), { scrollLeft: 700 });
  expect(fades()).toEqual({ left: true, right: true });

  // The class has to be REMOVED as well as added — a toggle that only ever adds
  // leaves a fade advertising content that is no longer there.
  setMetrics(content(), { scrollLeft: 0, clientWidth: 500, scrollWidth: 500 });
  expect(fades()).toEqual({ left: false, right: false });
});

test('Marquee renders the row twice, hides the copy from assistive tech and fades both edges', () => {
  mount(
    <ReqoreFadeScroller marquee>
      <Chips />
    </ReqoreFadeScroller>
  );

  const groups = document.querySelectorAll('.reqore-fade-scroller-marquee-group');

  expect(groups.length).toBe(2);
  expect(document.querySelectorAll('.reqore-tag').length).toBe(6);
  expect(groups[1].getAttribute('aria-hidden')).toBe('true');
  expect(groups[0].getAttribute('aria-hidden')).toBeNull();
  expect(wrapper().classList.contains('reqore-fade-scroller-marquee')).toBe(true);
  // Static fades: a marquee always has content past both edges.
  expect(wrapper().classList.contains('reqore-fade-scroller-marquee-fade')).toBe(true);
});

test('Marquee with fade={false} fades neither edge', () => {
  mount(
    <ReqoreFadeScroller marquee fade={false}>
      <Chips />
    </ReqoreFadeScroller>
  );

  expect(wrapper().classList.contains('reqore-fade-scroller-marquee')).toBe(true);
  expect(wrapper().classList.contains('reqore-fade-scroller-marquee-fade')).toBe(false);
  expect(fades()).toEqual({ left: false, right: false });
});

test('Marquee ignores dragToScroll: a self-driving row is not grabbable', () => {
  mount(
    <ReqoreFadeScroller marquee dragToScroll>
      <Chips />
    </ReqoreFadeScroller>
  );
  setMetrics(content(), { scrollLeft: 0 });

  expect(content().classList.contains('reqore-fade-scroller-draggable')).toBe(false);
});

test('Without marquee the row is rendered once', () => {
  mount(
    <ReqoreFadeScroller>
      <Chips />
    </ReqoreFadeScroller>
  );

  expect(document.querySelectorAll('.reqore-fade-scroller-marquee-group').length).toBe(0);
  expect(document.querySelectorAll('.reqore-tag').length).toBe(3);
});
