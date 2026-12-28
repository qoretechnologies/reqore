// Copyright 2026 Qore Technologies, s.r.o.
import { render } from '@testing-library/react';
import { getContrast, parseToRgb } from 'polished';
import { ReactElement } from 'react';
import {
  ReqoreAccordion,
  ReqoreBubble,
  ReqoreButton,
  ReqoreCallout,
  ReqoreContent,
  ReqoreEmptyState,
  ReqoreEntityRow,
  ReqoreInput,
  ReqoreLayoutContent,
  ReqoreMessage,
  ReqorePanel,
  ReqoreSeverityRow,
  ReqoreStatistic,
  ReqoreTag,
  ReqoreTestimonial,
  ReqoreTextarea,
  ReqoreUIProvider,
} from '../src';
import { DEFAULT_THEME, IReqoreTheme } from '../src/constants/theme';
import { buildTheme } from '../src/helpers/colors';
import { TReqoreHexColor } from '../src/components/Effect';

type TChannels = { r: number; g: number; b: number; a: number };

const NOTHING: TChannels = { r: 0, g: 0, b: 0, a: 0 };

const channels = (value: string): TChannels | undefined => {
  if (!value || value === 'transparent') {
    return NOTHING;
  }

  try {
    const { red, green, blue, alpha } = parseToRgb(value) as {
      red: number;
      green: number;
      blue: number;
      alpha?: number;
    };

    return { r: red, g: green, b: blue, a: alpha ?? 1 };
  } catch {
    return undefined;
  }
};

const hex = ({ r, g, b }: TChannels) =>
  `#${[r, g, b].map((channel) => Math.round(channel).toString(16).padStart(2, '0')).join('')}`;

/** What is painted under `element`: its own fill and its ancestors', laid over each other. */
const paintedUnder = (element: Element): string => {
  const fills: TChannels[] = [];

  for (let at: Element | null = element; at; at = at.parentElement) {
    const fill = channels(getComputedStyle(at).backgroundColor);

    if (fill && fill.a > 0) {
      fills.unshift(fill);
    }

    if (fill && fill.a >= 1) {
      break;
    }
  }

  return hex(
    fills.reduce<TChannels>(
      (under, over) => ({
        r: over.r * over.a + under.r * (1 - over.a),
        g: over.g * over.a + under.g * (1 - over.a),
        b: over.b * over.a + under.b * (1 - over.a),
        a: 1,
      }),
      { r: 255, g: 255, b: 255, a: 1 }
    )
  );
};

/** The words `root` draws: its text, and the values of its fields. */
const wordsOf = (root: Element): string =>
  [
    root.textContent,
    ...Array.from(root.querySelectorAll<HTMLInputElement>('input, textarea')).map(
      (field) => field.value
    ),
  ]
    .join(' ')
    .trim();

/**
 * Every word of `root` whose colour reads below 4.5:1 on what is painted under it, and every icon
 * below 3:1 (WCAG's bar for a graphic).
 */
const unreadable = (root: Element): string[] =>
  Array.from(root.querySelectorAll('*')).flatMap((element) => {
    // a field's words are its value
    const holdsWords =
      Array.from(element.childNodes).some(
        (node) => node.nodeType === Node.TEXT_NODE && node.textContent!.trim()
      ) || !!(element as HTMLInputElement).value?.trim?.();

    if (!holdsWords && !element.classList.contains('reqore-icon')) {
      return [];
    }

    const words = channels(getComputedStyle(element).color);

    if (!words || words.a === 0) {
      return [];
    }

    const under = paintedUnder(element);
    const ratio = getContrast(hex(words), under);
    const least = holdsWords ? 4.5 : 3;
    const name =
      Array.from(element.classList).find((name) => name.startsWith('reqore-')) ??
      element.tagName.toLowerCase();

    return ratio < least ? [`${name}: ${hex(words)} on ${under} (${ratio.toFixed(2)}:1)`] : [];
  });

/** Surfaces drawn in the muted intent, which is translucent. */
const MUTED: Record<string, ReactElement> = {
  'an empty state': <ReqoreEmptyState intent='muted' title='Nothing to show' icon='InboxLine' />,
  'a panel': (
    <ReqorePanel intent='muted' label='Rules'>
      Words
    </ReqorePanel>
  ),
  'a message': (
    <ReqoreMessage intent='muted' title='Saved'>
      Words
    </ReqoreMessage>
  ),
  'a callout': (
    <ReqoreCallout intent='muted' title='Saved'>
      Words
    </ReqoreCallout>
  ),
  'an entity row': <ReqoreEntityRow intent='muted' label='Invoices' description='Words' />,
  'a button': <ReqoreButton intent='muted'>Cancel</ReqoreButton>,
  'a tag': <ReqoreTag intent='muted' label='Paused' />,
  'a bubble': <ReqoreBubble intent='muted'>Words</ReqoreBubble>,
};

/** Surfaces a host gives a translucent main of its own. */
const ON_A_TRANSLUCENT_MAIN = (main: TReqoreHexColor): Record<string, ReactElement> => ({
  'a panel': (
    <ReqorePanel customTheme={{ main }} label='Rules'>
      Words
    </ReqorePanel>
  ),
  'an accordion': (
    <ReqoreAccordion
      customTheme={{ main }}
      items={[{ label: 'Rules', content: 'Words', isOpen: true }]}
    />
  ),
  'a statistic': <ReqoreStatistic customTheme={{ main }} value={12} label='Rules' rounded />,
  'an entity row': <ReqoreEntityRow customTheme={{ main }} label='Invoices' description='Words' />,
  'a severity row': <ReqoreSeverityRow customTheme={{ main }} label='Disk' />,
  'a message': (
    <ReqoreMessage customTheme={{ main }} title='Saved'>
      Words
    </ReqoreMessage>
  ),
  'a callout': (
    <ReqoreCallout customTheme={{ main }} title='Saved'>
      Words
    </ReqoreCallout>
  ),
  'a testimonial': (
    <ReqoreTestimonial customTheme={{ main }} quote='It works.' author='A reader' />
  ),
  'a button': <ReqoreButton customTheme={{ main }}>Cancel</ReqoreButton>,
  'a tag': <ReqoreTag customTheme={{ main }} label='Paused' />,
  'a field': <ReqoreInput customTheme={{ main }} value='Invoices' onChange={() => undefined} />,
  'a text area': (
    <ReqoreTextarea customTheme={{ main }} value='Paid in full' onChange={() => undefined} />
  ),
});

const THEMES: Record<string, Partial<IReqoreTheme> | undefined> = {
  'a dark theme': undefined,
  'a light theme': { main: '#ffffff' },
};

/**
 * A surface's words are read against the colour it paints. A translucent colour (the muted
 * intent's, or a host's) is painted as it is by a button or a tag, and opaque by a panel, an
 * accordion, a statistic's tile or a row, which paint through polished's `rgba`: the words of a
 * muted empty state were once read as if the page showed through the near-white tile it paints,
 * and drawn near-white on it.
 */
describe.each(Object.entries(THEMES))('on %s', (_, theme) => {
  const muted = buildTheme({ ...DEFAULT_THEME, main: theme?.main ?? DEFAULT_THEME.main }).intents
    .muted as TReqoreHexColor;
  const surfaces = [
    ...Object.entries(MUTED).map(([name, surface]) => [`muted ${name}`, surface] as const),
    ...Object.entries(ON_A_TRANSLUCENT_MAIN(muted)).map(
      ([name, surface]) => [`${name} on a translucent main`, surface] as const
    ),
  ];

  it.each(surfaces)('%s draws words that read on its fill', (_, surface) => {
    render(
      <ReqoreUIProvider theme={theme}>
        <ReqoreLayoutContent>
          <ReqoreContent>{surface}</ReqoreContent>
        </ReqoreLayoutContent>
      </ReqoreUIProvider>
    );

    const content = document.querySelector('.reqore-content')!;

    // the surface drew its words, and every one of them reads
    expect(wordsOf(content)).not.toBe('');
    expect(unreadable(content)).toEqual([]);
  });
});
