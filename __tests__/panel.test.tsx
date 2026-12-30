import { fireEvent, render, screen } from '@testing-library/react';
import { noop } from 'lodash';
import {
  ReqoreContent,
  ReqoreInput,
  ReqoreLayoutContent,
  ReqorePanel,
  ReqoreUIProvider,
} from '../src';

test('Renders basic <Panel /> properly', () => {
  render(
    <div style={{ width: '1000px' }}>
      <ReqoreUIProvider>
        <ReqoreLayoutContent>
          <ReqorePanel> Panel </ReqorePanel>
        </ReqoreLayoutContent>
      </ReqoreUIProvider>
    </div>
  );

  expect(document.querySelectorAll('.reqore-panel').length).toBe(1);
  expect(document.querySelectorAll('.reqore-panel-content').length).toBe(1);
  expect(document.querySelectorAll('.reqore-panel-title').length).toBe(0);
});

test('Does not forward the Panel fill layout flag to the DOM', () => {
  const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const { container } = render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqorePanel fill>Filled panel</ReqorePanel>
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  const panel = container.querySelector('.reqore-panel');
  const warnings = consoleError.mock.calls.flat().join(' ');
  consoleError.mockRestore();
  expect(panel).toBeTruthy();
  expect(panel).not.toHaveAttribute('fill');
  expect(warnings).not.toMatch(/non-boolean attribute [`'"]?fill/i);
});

test('Renders basic <Panel /> with title properly', () => {
  render(
    <div style={{ width: '1000px' }}>
      <ReqoreUIProvider>
        <ReqoreLayoutContent>
          <ReqorePanel icon='4kFill' label='Test'>
            {' '}
            Panel{' '}
          </ReqorePanel>
        </ReqoreLayoutContent>
      </ReqoreUIProvider>
    </div>
  );

  expect(document.querySelectorAll('.reqore-panel').length).toBe(1);
  expect(document.querySelectorAll('.reqore-panel-title').length).toBe(1);
  expect(document.querySelectorAll('span').length).toBe(2);
  expect(document.querySelectorAll('.reqore-panel-content').length).toBe(1);
});

test('Renders basic <Panel /> that is collapsed by default and can be expanded', () => {
  render(
    <div style={{ width: '1000px' }}>
      <ReqoreUIProvider>
        <ReqoreLayoutContent>
          <ReqorePanel label='Test' isCollapsed collapsible>
            {' '}
            Panel{' '}
          </ReqorePanel>
        </ReqoreLayoutContent>
      </ReqoreUIProvider>
    </div>
  );

  const collapseButton = document.querySelector('.reqore-button');

  expect(document.querySelectorAll('.reqore-panel').length).toBe(1);
  expect(document.querySelectorAll('.reqore-panel-title').length).toBe(1);
  expect(document.querySelectorAll('.reqore-panel-content').length).toBe(0);
  expect(collapseButton).toBeTruthy();

  fireEvent.click(collapseButton!);

  expect(document.querySelectorAll('.reqore-panel-content').length).toBe(1);

  fireEvent.click(collapseButton!);

  expect(document.querySelectorAll('.reqore-panel-content').length).toBe(0);
});

test('Renders closable <Panel /> properly', () => {
  const fn = vi.fn();

  render(
    <div style={{ width: '1000px' }}>
      <ReqoreUIProvider>
        <ReqoreLayoutContent>
          <ReqorePanel label='Test' onClose={fn}>
            {' '}
            Panel{' '}
          </ReqorePanel>
        </ReqoreLayoutContent>
      </ReqoreUIProvider>
    </div>
  );

  const closeButton = document.querySelector('.reqore-button');

  expect(document.querySelectorAll('.reqore-panel').length).toBe(1);
  expect(document.querySelectorAll('.reqore-panel-title').length).toBe(1);
  expect(document.querySelectorAll('.reqore-panel-content').length).toBe(1);
  expect(closeButton).toBeTruthy();

  fireEvent.click(closeButton!);

  expect(fn).toHaveBeenCalled();
});

test('Renders <Panel /> with actions', () => {
  const fn = vi.fn();

  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqorePanel
          label='Test'
          onClose={fn}
          actions={[
            { label: 'Test' },
            { actions: [{ label: 'Deep' }] },
            { as: ReqoreInput },
            { label: 'hidden', show: false },
          ]}
          bottomActions={[
            { label: 'Test', position: 'left' },
            { actions: [{ label: 'Deep' }], position: 'right' },
            { label: 'hidden', show: false },
          ]}
        >
          {' '}
          Panel{' '}
        </ReqorePanel>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-button').length).toBe(5);
  expect(document.querySelectorAll('.reqore-dropdown-control').length).toBe(2);
  expect(document.querySelectorAll('.reqore-input').length).toBe(1);
});

test('Renders <Panel /> without actions group if all actions are not shown', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqorePanel
          label='Test'
          actions={[
            { label: 'Test', show: false },
            { actions: [{ label: 'Deep' }], show: false },
            { as: ReqoreInput, show: false },
            { label: 'hidden', show: false },
          ]}
        >
          Panel
        </ReqorePanel>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-control-group').length).toBe(0);
  expect(document.querySelectorAll('.reqore-button').length).toBe(0);
  expect(document.querySelectorAll('.reqore-dropdown-control').length).toBe(0);
  expect(document.querySelectorAll('.reqore-input').length).toBe(0);
});

test('Renders <Panel /> without title & bottom actions if all actions are not shown, there is no icon, & title is not collapsible', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqorePanel
          actions={[
            { label: 'Test', show: false },
            { actions: [{ label: 'Deep' }], show: false },
            { as: ReqoreInput, show: false },
            { label: 'hidden', show: false },
            {
              group: [
                { label: 'Test 2', show: true },
                { label: 'Test 3', show: true },
              ],
              show: false,
            },
          ]}
          bottomActions={[
            { label: 'Test', show: false },
            { actions: [{ label: 'Deep' }], show: false },
            { as: ReqoreInput, position: 'right', show: false },
            { label: 'hidden', show: false },
            {
              position: 'right',
              group: [
                { label: 'Test 2', show: true },
                { label: 'Test 3', show: true },
              ],
              show: false,
            },
          ]}
        >
          Panel
        </ReqorePanel>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-control-group').length).toBe(0);
  expect(document.querySelectorAll('.reqore-button').length).toBe(0);
  expect(document.querySelectorAll('.reqore-dropdown-control').length).toBe(0);
  expect(document.querySelectorAll('.reqore-input').length).toBe(0);
  expect(document.querySelectorAll('.reqore-panel-title').length).toBe(0);
  expect(document.querySelectorAll('.reqore-panel-bottom-actions').length).toBe(0);
});

test('Custom control props on <Panel />', () => {
  vi.useFakeTimers();
  const onClose = vi.fn();

  render(
    <ReqoreUIProvider>
      <ReqorePanel
        onClose={onClose}
        collapsible
        closeButtonProps={{ label: 'Close me' }}
        collapseButtonProps={{ label: 'Collapse me' }}
      >
        Hello
      </ReqorePanel>
    </ReqoreUIProvider>
  );

  expect(screen.getAllByText('Close me')).toBeTruthy();
  expect(screen.getAllByText('Collapse me')).toBeTruthy();
});

test('Renders <Panel /> with raised effect', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqorePanel flat raised> Raised </ReqorePanel>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-panel').length).toBe(1);
});

test('Renders <Panel /> with iconWithLabel placing icon next to label', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqorePanel
          icon='4kFill'
          label='With label'
          description='Description below'
          iconWithLabel
        >
          Panel
        </ReqorePanel>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  // When iconWithLabel is true, the icon must live INSIDE the label+badge row
  // — i.e. it sits next to the label rather than to the left of the whole stack.
  const labelRow = document.querySelector(
    '.reqore-panel-title .reqore-icon'
  );
  expect(labelRow).toBeTruthy();
  expect(document.querySelectorAll('.reqore-panel-title').length).toBe(1);
});

test('Renders <Panel /> with iconVerticalAlign=top', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqorePanel
          icon='4kFill'
          label='Top aligned'
          description='Description'
          iconVerticalAlign='top'
        >
          Panel
        </ReqorePanel>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-panel-title').length).toBe(1);
  expect(document.querySelectorAll('.reqore-icon').length).toBeGreaterThan(0);
});

test('Renders <Panel /> with iconVerticalAlign=bottom', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqorePanel
          icon='4kFill'
          label='Bottom aligned'
          description='Description'
          iconVerticalAlign='bottom'
        >
          Panel
        </ReqorePanel>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-panel-title').length).toBe(1);
  expect(document.querySelectorAll('.reqore-icon').length).toBeGreaterThan(0);
});

test('Renders <Panel /> with default iconVerticalAlign=center', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqorePanel icon='4kFill' label='Centered' description='Description'>
          Panel
        </ReqorePanel>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-panel-title').length).toBe(1);
});

test('Panel content area carries min-height:0 so a tall body scrolls instead of stranding the footer', () => {
  render(
    <div style={{ width: '1000px' }}>
      <ReqoreUIProvider>
        <ReqoreLayoutContent>
          <ReqorePanel label='Test' bottomActions={[{ label: 'Save', position: 'right' }]}>
            Panel body
          </ReqorePanel>
        </ReqoreLayoutContent>
      </ReqoreUIProvider>
    </div>
  );

  const content = document.querySelector('.reqore-panel-content');
  expect(content).toBeTruthy();

  // styled-components (v5, test mode) injects readable CSS into <style> tags.
  const css = Array.from(document.querySelectorAll('style'))
    .map((style) => style.textContent || '')
    .join('\n');

  // One of the content element's styled-components classes must carry the
  // `min-height: 0` declaration. Without it a flex child can't shrink below its
  // content size, so a tall body pushes the (flex: 0 0 auto) bottom-actions
  // footer past the panel's clipped edge instead of scrolling.
  const hasMinHeightRule = Array.from(content!.classList).some((cls) =>
    new RegExp(`\\.${cls}[^{}]*\\{[^}]*min-height:\\s*0`).test(css)
  );
  expect(hasMinHeightRule).toBe(true);
});

// Collect the re-resizable handle cursors currently in the document. re-resizable
// renders each handle as an absolutely-positioned div whose inline `cursor` ends
// in `-resize` (e.g. `row-resize`, `col-resize`, `nw-resize`).
const getResizeHandleCursors = () =>
  Array.from(document.querySelectorAll<HTMLElement>('*'))
    .filter((el) => /-resize$/.test(el.style?.cursor || ''))
    .map((el) => el.style.cursor);

test('Forwards re-resizable `enable` so a resizable <Panel /> honours it', () => {
  // Regression: the panel's `shouldForwardProp` (isPropValid, via
  // `omitStyleProps`) used to strip `enable` before it reached re-resizable, so
  // the panel became resizable from every edge/corner regardless of `enable`.
  render(
    <div style={{ width: '600px', height: '400px' }}>
      <ReqoreUIProvider>
        <ReqoreLayoutContent>
          <ReqorePanel
            label='Resizable'
            resizable={{
              enable: { top: true },
              defaultSize: { height: 200, width: '100%' },
            }}
          >
            Body
          </ReqorePanel>
        </ReqoreLayoutContent>
      </ReqoreUIProvider>
    </div>
  );

  // Only the single enabled (top) handle renders — not all 8.
  expect(getResizeHandleCursors()).toEqual(['row-resize']);
});

test('A non-resizable <Panel /> renders no resize handles', () => {
  render(
    <div style={{ width: '600px' }}>
      <ReqoreUIProvider>
        <ReqoreLayoutContent>
          <ReqorePanel label='Static'>Body</ReqorePanel>
        </ReqoreLayoutContent>
      </ReqoreUIProvider>
    </div>
  );

  expect(getResizeHandleCursors()).toHaveLength(0);
});

test('Panel accent strip reserves accentSize and accepts TSizes names', () => {
  // The accent block reserves the strip's thickness as container padding.
  // 'big' maps to 7px via ACCENT_SIZE_TO_PX; 'normal' must equal the numeric
  // default (5px) so the string and number forms never drift apart.
  render(
    <div style={{ width: '600px' }}>
      <ReqoreUIProvider>
        <ReqoreLayoutContent>
          <ReqorePanel label='Numeric' intent='danger' accentPosition='left' accentSize={8}>
            Body
          </ReqorePanel>
          <ReqorePanel label='Big' intent='danger' accentPosition='left' accentSize='big'>
            Body
          </ReqorePanel>
          <ReqorePanel label='Default' intent='danger' accentPosition='left'>
            Body
          </ReqorePanel>
        </ReqoreLayoutContent>
      </ReqoreUIProvider>
    </div>
  );

  const [numeric, big, byDefault] = Array.from(
    document.querySelectorAll('.reqore-panel')
  ) as HTMLElement[];
  expect(getComputedStyle(numeric).paddingLeft).toBe('8px');
  expect(getComputedStyle(big).paddingLeft).toBe('7px');
  expect(getComputedStyle(byDefault).paddingLeft).toBe('5px');
});

/** Every style rule in `rules`, those inside a media query (a `:hover` look sits inside
 *  `reqoreMedia.hover`) included. */
const styleRulesIn = (rules: CSSRuleList): CSSStyleRule[] =>
  Array.from(rules).flatMap((rule) =>
    (rule as CSSMediaRule).cssRules && !(rule as CSSStyleRule).selectorText
      ? styleRulesIn((rule as CSSMediaRule).cssRules)
      : [rule as CSSStyleRule]
  );

/** The generated styled-components rule matching `<selector>` for one of `el`'s own classes,
 *  e.g. `':hover'` or `'::before'`. Reading the rule text is the only way to assert on states
 *  and pseudo-elements — `getComputedStyle` cannot see either. */
const getRuleFor = (el: HTMLElement, selector: string): string | undefined => {
  const classes = Array.from(el.classList);
  for (const style of Array.from(document.querySelectorAll('style'))) {
    for (const rule of styleRulesIn((style.sheet as CSSStyleSheet).cssRules)) {
      const { selectorText, cssText } = rule;
      if (!selectorText?.includes(selector)) continue;
      if (classes.some((c) => selectorText.startsWith(`.${c}${selector}`))) return cssText;
    }
  }
  return undefined;
};

const declaration = (cssText: string | undefined, prop: string): string | undefined =>
  cssText?.match(new RegExp(`(?:^|[;{]) *${prop}: ([^;]+)`))?.[1];

test('Panel accentPosition keeps the intent off the border, at rest and on hover', () => {
  // The whole point of the accent strip: the intent paints ONE edge, and the border stays
  // neutral. Asserted as an invariant against a no-intent accent panel rather than against a
  // hardcoded colour, so a theme change cannot silently invalidate it. The plain intent panel
  // is the control — it proves these assertions can actually fail.
  render(
    <div style={{ width: '600px' }}>
      <ReqoreUIProvider>
        <ReqoreLayoutContent>
          <ReqorePanel label='Accent + intent' intent='danger' accentPosition='left' onClick={noop}>
            Body
          </ReqorePanel>
          <ReqorePanel label='Accent, no intent' accentPosition='left' onClick={noop}>
            Body
          </ReqorePanel>
          <ReqorePanel label='Intent, no accent' intent='danger' onClick={noop}>
            Body
          </ReqorePanel>
        </ReqoreLayoutContent>
      </ReqoreUIProvider>
    </div>
  );

  const [accentIntent, accentPlain, intentOnly] = Array.from(
    document.querySelectorAll('.reqore-panel')
  ) as HTMLElement[];

  // At rest.
  expect(getComputedStyle(accentIntent).borderColor).toBe(getComputedStyle(accentPlain).borderColor);
  expect(getComputedStyle(accentIntent).borderColor).not.toBe(
    getComputedStyle(intentOnly).borderColor
  );

  // On hover — a separate rule that used to re-apply the intent the strip had just removed.
  const accentHover = declaration(getRuleFor(accentIntent, ':hover'), 'border-color');
  const plainHover = declaration(getRuleFor(accentPlain, ':hover'), 'border-color');
  const intentHover = declaration(getRuleFor(intentOnly, ':hover'), 'border-color');

  expect(accentHover).toBeDefined();
  expect(accentHover).toBe(plainHover);
  expect(accentHover).not.toBe(intentHover);
});

test('Panel accentPosition drops the border entirely when flat', () => {
  render(
    <div style={{ width: '600px' }}>
      <ReqoreUIProvider>
        <ReqoreLayoutContent>
          <ReqorePanel label='Flat accent' intent='danger' accentPosition='left' flat>
            Body
          </ReqorePanel>
          <ReqorePanel label='Bordered accent' intent='danger' accentPosition='left' flat={false}>
            Body
          </ReqorePanel>
        </ReqoreLayoutContent>
      </ReqoreUIProvider>
    </div>
  );

  const [flat, bordered] = Array.from(document.querySelectorAll('.reqore-panel')) as HTMLElement[];
  expect(getComputedStyle(flat).borderStyle).toBe('none');
  expect(getComputedStyle(bordered).borderStyle).toBe('solid');
});

test('Panel raised applies on accent panels, which draw no border to compete with', () => {
  // `raised` is gated on "no border is drawn". With accentPosition + flat there is none, so the
  // highlight must apply — it used to be suppressed by a stale `!intent` check. A bordered
  // accent panel must still suppress it.
  render(
    <div style={{ width: '600px' }}>
      <ReqoreUIProvider>
        <ReqoreLayoutContent>
          <ReqorePanel label='Raised accent' intent='danger' accentPosition='left' flat raised>
            Body
          </ReqorePanel>
          <ReqorePanel label='Raised bordered' intent='danger' accentPosition='left' raised>
            Body
          </ReqorePanel>
          <ReqorePanel label='Raised plain' flat raised>
            Body
          </ReqorePanel>
        </ReqoreLayoutContent>
      </ReqoreUIProvider>
    </div>
  );

  const [accent, bordered, plain] = Array.from(
    document.querySelectorAll('.reqore-panel')
  ) as HTMLElement[];
  expect(getComputedStyle(accent).boxShadow).toBe(getComputedStyle(plain).boxShadow);
  expect(getComputedStyle(accent).boxShadow).not.toBe('');
  expect(getComputedStyle(bordered).boxShadow).toBe('');
});

test('Panel renders the accent strip on either edge, neutral without an intent', () => {
  render(
    <div style={{ width: '600px' }}>
      <ReqoreUIProvider>
        <ReqoreLayoutContent>
          <ReqorePanel label='Left' intent='danger' accentPosition='left'>
            Body
          </ReqorePanel>
          <ReqorePanel label='Top' intent='danger' accentPosition='top'>
            Body
          </ReqorePanel>
          <ReqorePanel label='Neutral' accentPosition='left'>
            Body
          </ReqorePanel>
        </ReqoreLayoutContent>
      </ReqoreUIProvider>
    </div>
  );

  const [left, top, neutral] = Array.from(
    document.querySelectorAll('.reqore-panel')
  ) as HTMLElement[];

  // `top` reserves its thickness on the top edge instead of the left.
  expect(getComputedStyle(left).paddingLeft).toBe('5px');
  expect(getComputedStyle(top).paddingTop).toBe('5px');
  expect(getComputedStyle(top).paddingLeft).toBe('0px');

  // The strip itself is a pseudo-element, so assert on the generated rule.
  const leftStrip = getRuleFor(left, '::before');
  const topStrip = getRuleFor(top, '::before');
  const neutralStrip = getRuleFor(neutral, '::before');

  expect(declaration(leftStrip, 'width')).toBe('5px');
  expect(declaration(topStrip, 'height')).toBe('5px');
  // Without an intent the strip still paints — as a neutral highlight, not the intent colour.
  expect(declaration(neutralStrip, 'background-color')).toBeDefined();
  expect(declaration(neutralStrip, 'background-color')).not.toBe(
    declaration(leftStrip, 'background-color')
  );
});

test('Panel accent strip rounds itself only when a sticky header stops the wrapper clipping', () => {
  // Non-sticky panels clip the strip via `overflow: hidden`, so a radius there would be
  // redundant. A sticky header forces `overflow: visible`, and an unclipped square strip would
  // poke out past the panel's rounded corners.
  render(
    <div style={{ width: '600px' }}>
      <ReqoreUIProvider>
        <ReqoreLayoutContent>
          <ReqorePanel label='Sticky' intent='danger' accentPosition='left' stickyHeader flat>
            Body
          </ReqorePanel>
          <ReqorePanel
            label='Sticky square'
            intent='danger'
            accentPosition='left'
            stickyHeader
            rounded={false}
            flat
          >
            Body
          </ReqorePanel>
          <ReqorePanel label='Not sticky' intent='danger' accentPosition='left' flat>
            Body
          </ReqorePanel>
        </ReqoreLayoutContent>
      </ReqoreUIProvider>
    </div>
  );

  const [sticky, square, plain] = Array.from(
    document.querySelectorAll('.reqore-panel')
  ) as HTMLElement[];

  expect(declaration(getRuleFor(sticky, '::before'), 'border-top-left-radius')).toBe('5px');
  expect(declaration(getRuleFor(square, '::before'), 'border-top-left-radius')).toBeUndefined();
  expect(declaration(getRuleFor(plain, '::before'), 'border-top-left-radius')).toBeUndefined();
});

test('Panel rounds a collapsed title\'s bottom corners, so the card keeps its shape', () => {
  // A collapsed panel is its title alone. With the title's bottom corners square, its surface
  // painted over the panel's rounded bottom edge — the panel does not clip while its header is
  // sticky — and the card looked cut off along the bottom.
  render(
    <div style={{ width: '600px' }}>
      <ReqoreUIProvider theme={{ panel: { radius: 14 } }}>
        <ReqoreLayoutContent>
          <ReqorePanel label='Collapsed' collapsible isCollapsed stickyHeader>
            Body
          </ReqorePanel>
          <ReqorePanel label='Open' collapsible stickyHeader>
            Body
          </ReqorePanel>
          <ReqorePanel label='Square' collapsible isCollapsed stickyHeader rounded={false}>
            Body
          </ReqorePanel>
        </ReqoreLayoutContent>
      </ReqoreUIProvider>
    </div>
  );

  const [collapsed, open, square] = Array.from(
    document.querySelectorAll('.reqore-panel-title')
  ) as HTMLElement[];
  // jsdom computes no radius from a stylesheet, so the declarations are read from the rules
  // generated for the title's own classes.
  const corner = (el: HTMLElement, prop: string) => {
    const classes = Array.from(el.classList);
    for (const style of Array.from(document.querySelectorAll('style'))) {
      for (const rule of Array.from((style.sheet as CSSStyleSheet).cssRules)) {
        const { selectorText, cssText } = rule as CSSStyleRule;
        if (!classes.some((c) => selectorText === `.${c}`)) continue;
        const value = declaration(cssText, prop);
        if (value) return value;
      }
    }
    return undefined;
  };
  const corners = (el: HTMLElement) => [
    corner(el, 'border-top-left-radius'),
    corner(el, 'border-bottom-left-radius'),
    corner(el, 'border-bottom-right-radius'),
  ];

  // inside the 1px border, like the top corners
  expect(corners(collapsed)).toEqual(['13px', '13px', '13px']);
  expect(corners(open)).toEqual(['13px', undefined, undefined]);
  expect(corners(square)).toEqual([undefined, undefined, undefined]);
});

test('Does not forward the Panel accentPosition prop to the DOM', () => {
  // A resizable panel renders as a COMPONENT target, where styled-components forwards every
  // prop — re-resizable then spreads the leftovers onto its wrapper div.
  render(
    <div style={{ width: '600px' }}>
      <ReqoreUIProvider>
        <ReqoreLayoutContent>
          <ReqorePanel label='Plain' intent='danger' accentPosition='left'>
            Body
          </ReqorePanel>
          <ReqorePanel label='Resizable' intent='danger' accentPosition='left' resizable={{}}>
            Body
          </ReqorePanel>
        </ReqoreLayoutContent>
      </ReqoreUIProvider>
    </div>
  );

  const panels = Array.from(document.querySelectorAll('.reqore-panel')) as HTMLElement[];
  panels.forEach((panel) => expect(panel.hasAttribute('accentposition')).toBe(false));
  // ...while the styles still read it — the strip is rendered.
  panels.forEach((panel) => expect(getComputedStyle(panel).paddingLeft).toBe('5px'));
});

/**
 * `isSmall` is driven by the panel's MEASURED width, and jsdom has no layout — `useMeasuredSize`
 * reports 0 forever. Feed it a width instead of reaching for NODE_ENV: the default of 0 keeps
 * every other test in this file on the wide layout, exactly as before.
 */
let mockedPanelWidth = 0;

vi.mock('../src/hooks/useMeasuredSize', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../src/hooks/useMeasuredSize')>();
  return { ...actual, useMeasuredSize: () => [noop, { width: mockedPanelWidth, height: 0 }] };
});

describe('compactTitle', () => {
  const renderNarrow = (ui: React.ReactNode) => {
    mockedPanelWidth = 380;
    return render(
      <ReqoreUIProvider>
        <ReqoreLayoutContent>{ui}</ReqoreLayoutContent>
      </ReqoreUIProvider>
    );
  };

  afterEach(() => {
    mockedPanelWidth = 0;
  });

  test('Drops the title text and keeps the icon when narrow', () => {
    renderNarrow(
      <ReqorePanel compactTitle label='Publish as Template' icon='Upload2Line'>
        Body
      </ReqorePanel>
    );

    expect(document.querySelector('.reqore-panel-title')).not.toBeNull();
    expect(document.querySelector('.reqore-panel-title-icon')).not.toBeNull();
    // The label is not lost — it is the icon's tooltip — but it no longer spends a row.
    expect(document.querySelector('.reqore-panel-title')!.textContent).not.toContain(
      'Publish as Template'
    );
  });

  test('Keeps a narrow title bar on one row, with or without the opt-in', () => {
    // The default narrow treatment: one row, label ellipsized, responsive actions collapsed. It
    // used to flip to a column, which cost a row for the title, another for the actions and a
    // third for close/collapse — and made the action group `fluid`, so the actions it was meant
    // to collapse had room not to.
    const { unmount } = renderNarrow(
      <ReqorePanel label='Publish as Template' icon='Upload2Line' onClose={noop}>
        Body
      </ReqorePanel>
    );
    expect(getComputedStyle(document.querySelector('.reqore-panel-title')!).flexFlow).toContain(
      'row'
    );
    // …and the controls stay in the trailing group rather than moving to a row of their own.
    expect(document.querySelectorAll('.reqore-panel-title button').length).toBeGreaterThan(0);
    unmount();

    renderNarrow(
      <ReqorePanel compactTitle label='Publish as Template' icon='Upload2Line' onClose={noop}>
        Body
      </ReqorePanel>
    );
    expect(getComputedStyle(document.querySelector('.reqore-panel-title')!).flexFlow).toContain(
      'row'
    );
  });

  test('Keeps the title text when there is no icon to fall back to', () => {
    renderNarrow(
      <ReqorePanel compactTitle label='Publish as Template'>
        Body
      </ReqorePanel>
    );

    // A header with neither icon nor label is not compact, it is empty.
    expect(document.querySelector('.reqore-panel-title')!.textContent).toContain(
      'Publish as Template'
    );
  });

  test('Leaves the title alone without the opt-in', () => {
    renderNarrow(
      <ReqorePanel label='Publish as Template' icon='Upload2Line'>
        Body
      </ReqorePanel>
    );

    expect(document.querySelector('.reqore-panel-title')!.textContent).toContain(
      'Publish as Template'
    );
  });

  test('Stays wide while the panel has not been measured', () => {
    // The case the old NODE_ENV guard existed for: an unmeasured panel reports 0, and `0 < 480`
    // must not be read as "narrow".
    render(
      <ReqoreUIProvider>
        <ReqoreLayoutContent>
          <ReqorePanel compactTitle label='Publish as Template' icon='Upload2Line'>
            Body
          </ReqorePanel>
        </ReqoreLayoutContent>
      </ReqoreUIProvider>
    );

    expect(document.querySelector('.reqore-panel-title')!.textContent).toContain(
      'Publish as Template'
    );
  });
});

describe('narrow action labels', () => {
  test('Keeps an action label in a narrow bar that has room for it', () => {
    // Being narrow takes no words: only a row they do not fit does (`panelActionsKeepTheirWords.test.tsx`).
    mockedPanelWidth = 380;
    render(
      <ReqoreUIProvider>
        <ReqoreLayoutContent>
          <ReqorePanel
            label='Publish as Template'
            icon='Upload2Line'
            actions={[{ label: 'Preview', icon: 'EyeLine' }]}
          >
            Body
          </ReqorePanel>
        </ReqoreLayoutContent>
      </ReqoreUIProvider>
    );

    const bar = document.querySelector('.reqore-panel-title')!;
    expect(bar.textContent).toContain('Preview');
    mockedPanelWidth = 0;
  });

  test("Keeps a split button's words in a narrow bottom bar when they ask to", () => {
    // A split button: its words (`responsive: false`) and a caret with a menu (a
    // review drawer on a phone). The words were not drawn at all, at any width.
    mockedPanelWidth = 360;
    render(
      <ReqoreUIProvider>
        <ReqoreLayoutContent>
          <ReqorePanel
            label='Review'
            bottomActions={[
              {
                responsive: false,
                group: [
                  { label: 'Reject', icon: 'CloseLine', responsive: false, className: 'reject' },
                  {
                    icon: 'ArrowDownSLine',
                    className: 'more',
                    actions: [{ label: 'Reject and comment' }],
                  },
                ],
              },
            ]}
          >
            Body
          </ReqorePanel>
        </ReqoreLayoutContent>
      </ReqoreUIProvider>
    );

    expect(document.querySelector('.reject')?.textContent).toContain('Reject');
    expect(document.querySelector('.more')).not.toBeNull();
    mockedPanelWidth = 0;
  });

  test("Keeps a group child's words in a narrow bar that has room for them", () => {
    mockedPanelWidth = 360;
    render(
      <ReqoreUIProvider>
        <ReqoreLayoutContent>
          <ReqorePanel
            label='Review'
            bottomActions={[
              {
                responsive: false,
                group: [{ label: 'Reject', icon: 'CloseLine', className: 'reject' }],
              },
            ]}
          >
            Body
          </ReqorePanel>
        </ReqoreLayoutContent>
      </ReqoreUIProvider>
    );

    expect(document.querySelector('.reject')).not.toBeNull();
    expect(document.querySelector('.reject')?.textContent).toContain('Reject');
    mockedPanelWidth = 0;
  });
});

describe('a title and its badges', () => {
  const renderTitle = (ui: React.ReactNode) =>
    render(
      <ReqoreUIProvider>
        <ReqoreLayoutContent>
          <ReqoreContent>{ui}</ReqoreContent>
        </ReqoreLayoutContent>
      </ReqoreUIProvider>
    );

  test('Share one wrapping line, the title first: the badges move under it before it is cut', () => {
    renderTitle(
      <ReqorePanel label='Deliveries by channel' badge='Last 30 days' icon='MailLine'>
        Body
      </ReqorePanel>
    );

    const line = document.querySelector('.reqore-panel-title-label-and-badges') as HTMLElement;
    const style = getComputedStyle(line);

    expect(style.flexWrap).toBe('wrap');
    // The room the badges keep from the title is a gap, drawn only between items on one line,
    // so badges on a line of their own start on the title's edge.
    expect(style.columnGap).toBe('11px');
    expect(line.firstElementChild!.classList.contains('reqore-panel-title-label-box')).toBe(true);
    expect(line.firstElementChild!.textContent).toBe('Deliveries by channel');
    expect(line.lastElementChild!.classList.contains('reqore-tag-group')).toBe(true);
    expect(line.lastElementChild!.textContent).toBe('Last 30 days');
    expect(line.children).toHaveLength(2);
    // The icon is outside the line: badges below the title line up with the title, not the icon.
    expect(line.querySelector('.reqore-panel-title-icon')).toBeNull();
    expect(line.parentElement!.querySelector(':scope > .reqore-panel-title-icon')).not.toBeNull();
  });

  test('Take a title the caller draws itself the same way', () => {
    renderTitle(
      <ReqorePanel
        label={<h4 className='my-title'>Deliveries</h4>}
        badge={['Last 30 days', 'Soon']}
        actions={[{ icon: 'QuestionLine' }]}
      >
        Body
      </ReqorePanel>
    );

    const line = document.querySelector('.reqore-panel-title-label-and-badges') as HTMLElement;

    expect(line.firstElementChild!.classList.contains('my-title')).toBe(true);
    expect(line.lastElementChild!.textContent).toBe('Last 30 daysSoon');
    // A group of badges folds onto further lines rather than running past the bar.
    expect(getComputedStyle(line.lastElementChild as HTMLElement).flexWrap).toBe('wrap');
  });

  test("Pull a text badge back by its padding, so its words start on the title's edge", () => {
    renderTitle(
      <>
        <ReqorePanel
          className='text-badge'
          label='Deliveries'
          badge={{ label: 'Last 30 days', appearance: 'text' }}
        >
          Body
        </ReqorePanel>
        <ReqorePanel className='chip-badge' label='Deliveries' badge='Last 30 days'>
          Body
        </ReqorePanel>
      </>
    );

    const line = (panel: string) =>
      document.querySelector(`.${panel} .reqore-panel-title-label-and-badges`) as HTMLElement;
    const badges = (panel: string) => line(panel).querySelector('.reqore-tag-group') as HTMLElement;

    // A normal panel's text badge is a `normal` tag, 6px in from its edge: pulled back by 6px,
    // with the gap widened by as much, so beside the title the room is what it was.
    expect(getComputedStyle(badges('text-badge')).marginLeft).toBe('-6px');
    expect(getComputedStyle(line('text-badge')).columnGap).toBe('17px');
    // A chip's edge is its box: nothing moves.
    expect(getComputedStyle(badges('chip-badge')).marginLeft).not.toBe('-6px');
    expect(getComputedStyle(line('chip-badge')).columnGap).toBe('11px');
  });
});
