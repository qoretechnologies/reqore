import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { forwardRef } from 'react';
import {
  ReqoreContent,
  ReqoreDescriptionList,
  ReqoreLayoutContent,
  ReqorePanel,
  ReqoreUIProvider,
} from '../src';
import { IReqorePanelProps, StyledPanelTopBar } from '../src/components/Panel';
import { DEFAULT_THEME } from '../src/constants/theme';
import { IReqoreUIProviderProps } from '../src/containers/UIProvider';

const renderPanel = (
  props: Partial<IReqorePanelProps> = {},
  options?: IReqoreUIProviderProps['options']
) =>
  render(
    <ReqoreUIProvider options={options}>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqorePanel label='Recent runs' {...props}>
            <p>Three runs today.</p>
          </ReqorePanel>
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

const heading = () => document.querySelector<HTMLElement>('.reqore-panel .reqore-label-editor')!;
const labelBox = () => document.querySelector<HTMLElement>('.reqore-panel-title-label-box')!;
// the rules styled-components wrote for an element's classes, at any depth (a media query's too)
const rulesOf = (element: Element) => {
  const classes = Array.from(element.classList);
  const css = Array.from(document.querySelectorAll('style'))
    .map((style) => style.textContent ?? '')
    .join('\n');
  return classes
    .flatMap((name) => css.match(new RegExp(`[^}]*\\.${name}[^{]*\\{[^}]*\\}`, 'g')) ?? [])
    .join('\n');
};

describe("a panel's title drawn at a size of its own (labelTextSize)", () => {
  afterEach(() => cleanup());

  test('is drawn at that size, whatever heading level it renders as', () => {
    renderPanel({ labelTextSize: 28, size: 'small' });
    expect(heading().style.fontSize).toBe('28px');
    cleanup();
    renderPanel({ labelTextSize: 28, fitLabel: false });
    expect(heading().style.fontSize).toBe('28px');
  });

  test('moves to a new size on the fold timing, unless animations are off', () => {
    renderPanel({ labelTextSize: 28 });
    expect(rulesOf(labelBox())).toMatch(
      /@media \(prefers-reduced-motion:\s*no-preference\)\{[^{]*> \.reqore-label-editor\{[^}]*\btransition:font-size 250ms/
    );
    cleanup();
    renderPanel({ labelTextSize: 28 }, { animations: { dialogs: false } });
    expect(rulesOf(labelBox())).not.toContain('transition');
    cleanup();
    renderPanel();
    expect(rulesOf(labelBox())).not.toContain('transition');
  });

  test("a description list keeps the name for its terms' size", () => {
    render(
      <ReqoreUIProvider>
        <ReqoreDescriptionList
          label='Run'
          labelTextSize='small'
          items={[{ key: 'started', label: 'Started', content: 'today' }]}
        />
      </ReqoreUIProvider>
    );
    expect(heading().style.fontSize).not.toBe('small');
  });
});

describe('a sticky title that is stuck', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  /* jsdom lays nothing out: the scroll area shows 100px, the panel is 500px tall (it pins), and
     the line the title sits at is moved by hand. */
  const renderInScrollArea = (props: Partial<IReqorePanelProps>) => {
    let sentinelTop = 0;
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockImplementation(function (
      this: HTMLElement
    ) {
      return this.classList.contains('scroll-area') ? 100 : 0;
    });
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: Element
    ) {
      const top = this.getAttribute('aria-hidden') === 'true' && !this.className ? sentinelTop : 0;
      const height = this.classList.contains('reqore-panel') ? 500 : 0;
      return { top, bottom: top + height, height, left: 0, right: 0, width: 0, x: 0, y: top } as DOMRect;
    });
    render(
      <ReqoreUIProvider>
        {/* jsdom keeps \`overflow\` whole: the side the panel reads is named */}
        <div className='scroll-area' style={{ overflowY: 'auto' }}>
          <ReqorePanel label='Recent runs' stickyHeader {...props}>
            <p>Three runs today.</p>
          </ReqorePanel>
        </div>
      </ReqoreUIProvider>
    );
    return async (top: number) => {
      sentinelTop = top;
      await act(async () => {
        fireEvent(window, new Event('resize'));
        await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
      });
    };
  };
  const title = () => document.querySelector<HTMLElement>('.reqore-panel-title')!;

  test('says so on its bar and to the host, and again when it is let go', async () => {
    const onStuck = vi.fn();
    const moveTo = renderInScrollArea({ onStickyHeaderStuckChange: onStuck });
    expect(title().getAttribute('data-stuck')).toBeNull();
    expect(onStuck).not.toHaveBeenCalled();
    await moveTo(-40);
    expect(title().getAttribute('data-stuck')).toBe('true');
    expect(onStuck).toHaveBeenLastCalledWith(true);
    await moveTo(0);
    expect(title().getAttribute('data-stuck')).toBeNull();
    expect(onStuck).toHaveBeenLastCalledWith(false);
    expect(onStuck).toHaveBeenCalledTimes(2);
  });

  // jsdom computes no inherited background, so what the bar is told is read from its rule
  const takesThePanelsSurface = (props: Record<string, unknown>) => {
    render(
      <StyledPanelTopBar
        className='bar'
        theme={DEFAULT_THEME}
        size='normal'
        padded
        stickyHeader
        {...props}
      />
    );
    const takes = /background-color:inherit/.test(rulesOf(document.querySelector('.bar')!));
    cleanup();
    return takes;
  };

  test("with no surface of its own, takes the panel's where asked, and only while stuck", () => {
    const stuck = { $pins: true, isStuck: true, opacity: 0 };
    expect(takesThePanelsSurface({ ...stuck, stickyHeaderSurface: 'panel' })).toBe(true);
    expect(takesThePanelsSurface({ ...stuck, stickyHeaderSurface: 'blur' })).toBe(false);
    expect(takesThePanelsSurface(stuck)).toBe(false);
    expect(takesThePanelsSurface({ ...stuck, isStuck: false, stickyHeaderSurface: 'panel' })).toBe(
      false
    );
    expect(takesThePanelsSurface({ ...stuck, $pins: false, stickyHeaderSurface: 'panel' })).toBe(
      false
    );
    // a title with a surface of its own keeps it
    expect(takesThePanelsSurface({ ...stuck, opacity: 1, stickyHeaderSurface: 'panel' })).toBe(
      false
    );
  });
});

describe("a panel's least size", () => {
  afterEach(() => cleanup());

  const panel = () => document.querySelector<HTMLElement>('.reqore-panel')!;

  test('is as narrow as its parent makes it, and as short only where asked', () => {
    renderPanel({ stickyHeader: true });
    expect(getComputedStyle(panel()).minWidth).toBe('0px');
    expect(getComputedStyle(panel()).minHeight).not.toBe('0px');
    cleanup();
    renderPanel({ stickyHeader: true, shrinkHeight: true });
    expect(getComputedStyle(panel()).minHeight).toBe('0px');
  });
});

describe("a panel's title row and its own actions", () => {
  afterEach(() => cleanup());

  test('the title row takes data attributes as they are written', () => {
    renderPanel({ labelProps: { 'data-track': 'recent-runs', className: 'own' } });
    const row = document.querySelector('.own')!;
    expect(row.getAttribute('data-track')).toBe('recent-runs');
  });

  /* A bar that stacks its actions hands each \`fluid: true, fixed: false\` (jsdom lays nothing out,
     so it never stacks here: the stack's own story draws it). A fixed control does not stretch. */
  test("an action the caller draws is told what Reqore's own buttons are", () => {
    const seen: Record<string, Record<string, unknown>> = {};
    const Own = forwardRef<HTMLSpanElement, Record<string, unknown>>(
      ({ fluid, fixed, className }, ref) => {
        seen[String(className)] = { fluid, fixed };
        return <span ref={ref}>own</span>;
      }
    );
    renderPanel({
      bottomActions: [
        { as: Own, fluid: true, fixed: false, props: { className: 'told' }, position: 'right' },
        { as: Own, props: { className: 'plain' }, position: 'left' },
      ],
    });
    expect(seen.told).toEqual({ fluid: true, fixed: false });
    // one that is told nothing is drawn fixed, as before
    expect(seen.plain.fixed).toBe(true);
  });
});
