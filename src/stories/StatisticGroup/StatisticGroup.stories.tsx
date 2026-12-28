import { StoryObj } from '@storybook/react';
import { Profiler } from 'react';
import { expect, waitFor } from 'storybook/test';
import {
  IReqoreStatisticGroupItem,
  ReqoreStatisticGroup,
} from '../../components/StatisticGroup';
import { ReqoreControlGroup, ReqoreP, ReqorePanel, ReqoreProgress } from '../../index';
import { useReqoreTheme } from '../../hooks/useTheme';
import { StoryMeta } from '../utils';
import { wordsBrokenAcrossLines } from '../utils/controlsInside';
import { SizeArg } from '../utils/args';
import { PHONE_STORY, PHONE_VIEWPORT } from '../utils/touchScreen';
import { withViewport } from '../utils/viewport';

const meta = {
  title: 'Display/Statistic Group',
  component: ReqoreStatisticGroup,
  argTypes: {
    ...SizeArg,
  },
} as StoryMeta<typeof ReqoreStatisticGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A list page's five headline figures, each with the line that says what it counts. */
const FIGURES: IReqoreStatisticGroupItem[] = [
  { label: 'Running', value: 12, description: 'workflows with orders in flight' },
  {
    label: 'Failing',
    value: 2,
    description: 'stopped on an error in the last hour',
    valueEffect: { color: '#e5484d' },
  },
  { label: 'Success rate', value: 98.2, suffix: '%', description: 'last 24 hours' },
  { label: 'Orders today', value: '4,204', description: 'since midnight' },
  { label: 'Last order', value: '2 min', description: 'ago, Order Fulfilment' },
];

const items = (group: HTMLElement) =>
  Array.from(group.querySelectorAll<HTMLElement>(':scope > .reqore-statistic-group-item'));

const groupIn = (canvasElement: HTMLElement, selector = '.reqore-statistic-group') =>
  canvasElement.querySelector<HTMLElement>(selector)!;

/** The figures' rows: how many distinct tops their cells have. */
const rowsOf = (group: HTMLElement) =>
  new Set(items(group).map((item) => Math.round(item.getBoundingClientRect().top))).size;

/** The hairline drawn by a box shadow, or none. */
const drawsHairline = (element: HTMLElement) => {
  const shadow = getComputedStyle(element).boxShadow;

  return shadow !== 'none' && !/rgba\(0, 0, 0, 0\)|transparent/.test(shadow);
};

export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders a list page\'s five headline figures in one row: each figure over its label and the line saying what it counts, a hairline between the figures and one above and below the strip. The first figure starts on the strip\'s edge. With room for every figure, nothing scrolls.',
      },
    },
  },
  render: (args) => (
    <div style={{ width: 960 }}>
      <ReqoreStatisticGroup {...args} items={FIGURES} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const group = groupIn(canvasElement);

    await waitFor(() => expect(items(group)).toHaveLength(5));
    expect(rowsOf(group)).toBe(1);
    // A wide strip shares its row; it scrolls only when its figures do not fit.
    expect(group.scrollWidth).toBeLessThanOrEqual(group.clientWidth + 1);
    expect(drawsHairline(group)).toBe(true);
    // A hairline before every figure but the first, which starts on the edge.
    expect(drawsHairline(items(group)[0])).toBe(false);
    items(group)
      .slice(1)
      .forEach((item) => expect(drawsHairline(item)).toBe(true));
    expect(
      Math.abs(
        items(group)[0].querySelector('.reqore-statistic')!.getBoundingClientRect().left -
          group.getBoundingClientRect().left
      )
    ).toBeLessThanOrEqual(1);
  },
};

export const NarrowFoldsToTwoPerRow: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders the same five figures in a 360px box with `narrowLayout="wrap"`: narrower than 480px, the strip folds to two figures a row (three rows), a hairline between the two of a row and above every row after the first. An opt-in kept for a host that asks for it; the default stays one row and scrolls.',
      },
    },
  },
  render: () => (
    <div style={{ width: 360 }}>
      <ReqoreStatisticGroup items={FIGURES} narrowLayout='wrap' />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const group = groupIn(canvasElement);

    await waitFor(() => expect(group.getAttribute('data-narrow')).toBe('true'));
    expect(rowsOf(group)).toBe(3);
    const [first, second, third] = items(group);
    // Two to a row, the first of each on the edge.
    expect(Math.round(first.getBoundingClientRect().top)).toBe(
      Math.round(second.getBoundingClientRect().top)
    );
    expect(Math.round(third.getBoundingClientRect().left)).toBe(
      Math.round(first.getBoundingClientRect().left)
    );
    // Nothing reaches past the box.
    expect(group.scrollWidth).toBeLessThanOrEqual(group.clientWidth + 1);
  },
};

export const NarrowScrollsSideways: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders the five figures in a 360px box: one row that scrolls sideways, each figure at least 96px wide, the scrollbar hidden. The default: a strip never breaks into two rows.',
      },
    },
  },
  render: () => (
    <div style={{ width: 360 }}>
      <ReqoreStatisticGroup items={FIGURES} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const group = groupIn(canvasElement);

    await waitFor(() => expect(group.getAttribute('data-narrow')).toBe('true'));
    expect(rowsOf(group)).toBe(1);
    expect(group.scrollWidth).toBeGreaterThan(group.clientWidth);
    items(group).forEach((item) =>
      expect(item.getBoundingClientRect().width).toBeGreaterThanOrEqual(95)
    );
  },
};

export const OnAPhone: Story = {
  globals: PHONE_STORY.globals,
  parameters: {
    ...PHONE_STORY.parameters,
    docs: {
      description: {
        story:
          'Renders the five figures on a phone (390 px) with a 16px gutter: one row that scrolls sideways inside the strip, every figure at least 96px wide, and nothing past the screen.',
      },
    },
  },
  render: () => (
    <div style={{ padding: '0 16px', maxWidth: PHONE_VIEWPORT.width, boxSizing: 'border-box' }}>
      <ReqoreStatisticGroup items={FIGURES} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await withViewport(PHONE_VIEWPORT.width, PHONE_VIEWPORT.height, async (narrowed) => {
      const group = groupIn(canvasElement);

      await waitFor(() => expect(group.getAttribute('data-narrow')).toBe('true'));
      expect(rowsOf(group)).toBe(1);
      // The strip scrolls inside itself; the page does not.
      expect(group.scrollWidth).toBeGreaterThan(group.clientWidth);
      if (narrowed) {
        await waitFor(() =>
          expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth + 1)
        );
      }
    });
  },
};

export const AScrollingStripFadesItsCutEdgeOnAPhone: Story = {
  globals: PHONE_STORY.globals,
  parameters: {
    ...PHONE_STORY.parameters,
    docs: {
      description: {
        story:
          'Renders the five figures on a phone (390 px): the strip scrolls sideways, so the figure its edge cuts fades out at that edge, and reads as one to scroll to rather than as the last. Scrolled to its end, the fade there goes and the start, which now cuts a figure, fades instead.',
      },
    },
  },
  render: () => (
    <div style={{ padding: '0 16px', maxWidth: PHONE_VIEWPORT.width, boxSizing: 'border-box' }}>
      <ReqoreStatisticGroup items={FIGURES} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await withViewport(PHONE_VIEWPORT.width, PHONE_VIEWPORT.height, async () => {
      const group = groupIn(canvasElement);

      // at its start: its end cuts a figure and fades, its start does not
      await waitFor(() => {
        expect(group.scrollWidth).toBeGreaterThan(group.clientWidth);
        expect(group.getAttribute('data-cut-end')).toBe('true');
        expect(group.hasAttribute('data-cut-start')).toBe(false);
      });
      await expect(getComputedStyle(group).maskImage).toContain('linear-gradient');

      // scrolled to its end: the fade there goes, and the start fades
      group.scrollLeft = group.scrollWidth;
      await waitFor(() => {
        expect(group.hasAttribute('data-cut-end')).toBe(false);
        expect(group.getAttribute('data-cut-start')).toBe('true');
      });
      group.scrollLeft = 0;
      await waitFor(() => expect(group.hasAttribute('data-cut-start')).toBe(false));
    });
  },
};

export const ActiveFilterFigure: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders a strip whose "Failing" figure is a filter that is on: a 2px line in the info blue under it (blue says a filter is on). The figure is a button that toggles the filter (`onClick`, `aria-pressed`).',
      },
    },
  },
  render: () => (
    <div style={{ width: 960 }}>
      <ReqoreStatisticGroup
        items={FIGURES.map((figure) =>
          figure.label === 'Failing'
            ? {
                ...figure,
                active: true,
                role: 'button',
                tabIndex: 0,
                'aria-pressed': true,
                tooltip: 'Show every workflow again',
              }
            : figure
        )}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const group = groupIn(canvasElement);
    const active = await waitFor(() => {
      const item = group.querySelector<HTMLElement>('[data-active="true"]');

      expect(item).toBeTruthy();

      return item!;
    });

    expect(active.textContent).toContain('Failing');
    expect(getComputedStyle(active, '::after').height).toBe('2px');
    expect(group.querySelectorAll('[data-active="true"]')).toHaveLength(1);
  },
};

export const WithoutDividers: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders the five figures with `dividers={false}`: the same row and the same room between the figures, and no hairline drawn anywhere.',
      },
    },
  },
  render: () => (
    <div style={{ width: 960 }}>
      <ReqoreStatisticGroup items={FIGURES} dividers={false} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const group = groupIn(canvasElement);

    await waitFor(() => expect(items(group)).toHaveLength(5));
    expect(drawsHairline(group)).toBe(false);
    items(group).forEach((item) => expect(drawsHairline(item)).toBe(false));
  },
};

export const AtMostFiveFigures: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders a strip given seven figures: it draws the first five (a strip shows at most five headline figures; the rest belong in the detail) and says so in the console.',
      },
    },
  },
  render: () => (
    <div style={{ width: 960 }}>
      <ReqoreStatisticGroup
        items={[
          ...FIGURES,
          { label: 'Drafts', value: 3 },
          { label: 'Total versions', value: 26 },
        ]}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const group = groupIn(canvasElement);

    await waitFor(() => expect(items(group)).toHaveLength(5));
    expect(group.textContent).not.toContain('Drafts');
  },
};

export const Sizes: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders the strip at small, normal and big: the figures, their labels and the room around them scale with `size`.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical gapSize='big' fluid>
      {(['small', 'normal', 'big'] as const).map((size) => (
        <div key={size} data-size={size} style={{ width: 960 }}>
          <ReqoreP size='small' style={{ opacity: 0.6, margin: 0 }}>
            {size}
          </ReqoreP>
          <ReqoreStatisticGroup items={FIGURES.slice(0, 4)} size={size} />
        </div>
      ))}
    </ReqoreControlGroup>
  ),
  play: async ({ canvasElement }) => {
    const height = (size: string) =>
      groupIn(canvasElement, `[data-size="${size}"] .reqore-statistic-group`).getBoundingClientRect()
        .height;

    await waitFor(() => expect(height('small')).toBeGreaterThan(0));
    expect(height('small')).toBeLessThan(height('normal'));
    expect(height('normal')).toBeLessThan(height('big'));
  },
};

export const CustomTheme: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders the strip on a custom theme (`customTheme={{ main: "#0e2a47" }}`): its hairlines are a step off that main colour, not the default theme\'s.',
      },
    },
  },
  render: () => (
    <div style={{ width: 960, padding: 16, background: '#0e2a47' }}>
      <ReqoreStatisticGroup items={FIGURES.slice(0, 3)} customTheme={{ main: '#0e2a47' }} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const group = groupIn(canvasElement);

    await waitFor(() => expect(drawsHairline(group)).toBe(true));
    // The hairline is bluish: taken from the custom main colour.
    const [r, , b] = getComputedStyle(group).boxShadow.match(/\d+/g)!.map(Number);

    expect(b).toBeGreaterThan(r);
  },
};

export const InACardDividersBetween: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders the strip inside a titled card with `dividers="between"`: hairlines between the figures only. The card\'s title divider and its edge are the strip\'s top and bottom lines, so no second line is drawn 6px inside them.',
      },
    },
  },
  render: () => (
    <div style={{ width: 960 }}>
      <ReqorePanel label='Deliveries, last 30 days' flat={false} padded>
        <ReqoreStatisticGroup items={FIGURES.slice(0, 4)} dividers='between' />
      </ReqorePanel>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const group = groupIn(canvasElement);

    await waitFor(() => expect(items(group)).toHaveLength(4));
    // No line of its own above or below; the lines between the figures stay.
    expect(drawsHairline(group)).toBe(false);
    items(group)
      .slice(1)
      .forEach((item) => expect(drawsHairline(item)).toBe(true));
  },
};

export const PaddingApartFromSize: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders the same three normal figures three times: with `paddingSize="tiny"`, with the room their size gives them, and with `paddingSize="huge"`. The room around each figure grows from strip to strip, and the figures stay the same size.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical fluid gapSize='big' style={{ width: 720 }}>
      <ReqoreStatisticGroup className='room-tiny' items={FIGURES.slice(0, 3)} paddingSize='tiny' />
      <ReqoreStatisticGroup className='room-normal' items={FIGURES.slice(0, 3)} />
      <ReqoreStatisticGroup className='room-huge' items={FIGURES.slice(0, 3)} paddingSize='huge' />
    </ReqoreControlGroup>
  ),
  play: async ({ canvasElement }) => {
    const second = (selector: string) => items(groupIn(canvasElement, selector))[1];
    const room = (selector: string) => getComputedStyle(second(selector)).paddingTop;
    const figureSize = (selector: string) =>
      getComputedStyle(second(selector).querySelector('.reqore-statistic-value')!).fontSize;

    await waitFor(() => expect(second('.room-huge')).toBeTruthy());
    expect([room('.room-tiny'), room('.room-normal'), room('.room-huge')]).toEqual([
      '4px',
      '8px',
      '14px',
    ]);
    expect(getComputedStyle(second('.room-huge')).paddingLeft).toBe('17.5px');
    expect(figureSize('.room-tiny')).toBe(figureSize('.room-normal'));
    expect(figureSize('.room-huge')).toBe(figureSize('.room-normal'));
  },
};

/** Figures whose longest does not fit a quarter of 480px at its own size. */
const FIT_FIGURES: IReqoreStatisticGroupItem[] = [
  { label: 'Revenue', prefix: '€', value: '1,402,331', description: 'this month' },
  { label: 'Orders', value: '48,200', description: 'this month' },
  { label: 'Success rate', value: 98.2, suffix: '%', description: 'last 24 hours' },
  { label: 'Median response', value: 340, suffix: 'ms', description: 'last hour' },
];

/**
 * How often the fitted strip has drawn: a strip that fits its figures must stop drawing. It settles three times
 * (narrow, wide, narrow again), about eight draws the first time and fewer after; one that never stops passes any
 * bound.
 */
let fitCommits = 0;
const FIT_COMMIT_BOUND = 30;

const countFitCommits = () => {
  fitCommits += 1;

  if (fitCommits > FIT_COMMIT_BOUND) {
    throw new Error(`The strip is still drawing itself after ${fitCommits} commits`);
  }
};

const figureSizes = (group: HTMLElement, part = 'value') =>
  items(group).map((tile) => {
    const element = tile.querySelector<HTMLElement>(`.reqore-statistic-${part}`);

    return element ? parseFloat(getComputedStyle(element).fontSize) : undefined;
  });

/** Every figure's text is inside its box: none is cut with an ellipsis. */
const expectFiguresWhole = (group: HTMLElement) => {
  for (const value of Array.from(group.querySelectorAll<HTMLElement>('.reqore-statistic-value'))) {
    const range = document.createRange();

    range.selectNodeContents(value);
    expect(range.getBoundingClientRect().width).toBeLessThanOrEqual(
      value.getBoundingClientRect().width + 0.5
    );
  }
};

export const FiguresShareOneSizeThatFits: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders four figures in a 400px box, too narrow for all of them at their own size. Every figure, its prefix and its suffix with it, is drawn at one smaller size: the largest at which each fits its tile whole, so no figure is cut and none wraps. Given room, the figures grow back to their own size; the strip draws a handful of times and stops.',
      },
    },
  },
  beforeEach: () => {
    fitCommits = 0;
  },
  render: () => (
    <div className='fit-box' style={{ width: 400 }}>
      <Profiler id='fit' onRender={countFitCommits}>
        <ReqoreStatisticGroup items={FIT_FIGURES} />
      </Profiler>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const box = canvasElement.querySelector<HTMLElement>('.fit-box')!;
    const fitted = async () =>
      waitFor(() => {
        const group = groupIn(canvasElement);
        const sizes = figureSizes(group);

        expect(new Set(sizes).size).toBe(1);
        expect(sizes[0]).toBeLessThan(24);
        expect(sizes[0]).toBeGreaterThanOrEqual(16);
        // The units shrink with the number.
        expect(figureSizes(group, 'prefix')[0]).toBe(sizes[0]);
        expect(figureSizes(group, 'suffix')[2]).toBe(sizes[0]);
        expectFiguresWhole(group);
      });

    await fitted();
    // With room, every figure is its own size again.
    box.style.width = '1100px';
    await waitFor(() => expect(figureSizes(groupIn(canvasElement))).toEqual([24, 24, 24, 24]));
    box.style.width = '400px';
    await fitted();
    // A little later it has not drawn again.
    await waitFor(
      async () => {
        const before = fitCommits;

        await new Promise((resolve) => setTimeout(resolve, 300));
        expect(fitCommits).toBe(before);
      },
      { timeout: 5000 }
    );
  },
};

/** A wide figure with its own width, one with its own floor, and two that share the rest. */
const WIDTH_FIGURES: IReqoreStatisticGroupItem[] = [
  { label: 'Throughput', value: '1,284', suffix: 'orders / h', width: 280 },
  { label: 'Failing', value: 2, minWidth: 160 },
  { label: 'Running', value: 12 },
  { label: 'Waiting', value: 5 },
];

export const EachFigureItsOwnWidth: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders a strip whose first figure has its own width (280px) and whose second has its own floor (160px), in a 960px box and in a 420px one. In the wide box the first figure keeps its 280px and the other three share the rest equally; in the narrow one the strip scrolls, the first figure still 280px, the second at its 160px and the others at the group\'s 96px.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical gapSize='big'>
      <div style={{ width: 960 }}>
        <ReqoreStatisticGroup className='widths-wide' items={WIDTH_FIGURES} />
      </div>
      <div style={{ width: 420 }}>
        <ReqoreStatisticGroup className='widths-narrow' items={WIDTH_FIGURES} />
      </div>
    </ReqoreControlGroup>
  ),
  play: async ({ canvasElement }) => {
    const widths = (selector: string) =>
      items(groupIn(canvasElement, selector)).map((tile) => tile.getBoundingClientRect().width);

    await waitFor(() => expect(widths('.widths-narrow')).toHaveLength(4));
    const [wide, floored, running, waiting] = widths('.widths-wide');

    expect(Math.abs(wide - 280)).toBeLessThanOrEqual(0.5);
    // With room, the floor does not show: the three share equally, each wider than 160px.
    expect(floored).toBeGreaterThan(160);
    expect(Math.abs(running - floored)).toBeLessThanOrEqual(0.5);
    expect(Math.abs(running - waiting)).toBeLessThanOrEqual(0.5);

    const narrow = groupIn(canvasElement, '.widths-narrow');

    expect(narrow.scrollWidth).toBeGreaterThan(narrow.clientWidth + 1);
    const [narrowWide, narrowFloored] = widths('.widths-narrow');

    expect(Math.abs(narrowWide - 280)).toBeLessThanOrEqual(0.5);
    expect(Math.abs(narrowFloored - 160)).toBeLessThanOrEqual(0.5);
    for (const rest of widths('.widths-narrow').slice(2)) {
      expect(Math.abs(rest - 96)).toBeLessThanOrEqual(0.5);
    }
  },
};

/** Labels with long words, in tiles allowed to be narrower than the words. */
const LONG_WORD_FIGURES: IReqoreStatisticGroupItem[] = [
  { label: 'Dependencies', value: 14 },
  { label: 'Acknowledged', value: 3 },
  { label: 'Throughput', value: '1.2k' },
  { label: 'Retries', value: 0 },
  { label: 'Queued', value: 41 },
];

export const LabelWordsStayWhole: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders five figures with long label words ("DEPENDENCIES", "ACKNOWLEDGED") in a 360px box, with a `minItemWidth` of 56px that is narrower than those words. Each tile is at least as wide as its label\'s widest word, so no label breaks inside a word; the strip scrolls instead.',
      },
    },
  },
  render: () => (
    <div style={{ width: 360 }}>
      <ReqoreStatisticGroup items={LONG_WORD_FIGURES} minItemWidth={56} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const group = groupIn(canvasElement);

    await waitFor(() => {
      expect(items(group)).toHaveLength(5);
      for (const label of Array.from(group.querySelectorAll<HTMLElement>('.reqore-statistic-label'))) {
        expect(wordsBrokenAcrossLines(label)).toEqual([]);
      }
    });
    expect(group.scrollWidth).toBeGreaterThan(group.clientWidth + 1);
    for (const tile of items(group)) {
      const label = tile.querySelector<HTMLElement>('.reqore-statistic-label')!;

      expect(label.getBoundingClientRect().right).toBeLessThanOrEqual(
        tile.getBoundingClientRect().right + 0.5
      );
    }
  },
};

/** Figures of which one is a word drawn smaller than the numbers beside it. */
const BAND_FIGURES: IReqoreStatisticGroupItem[] = [
  { label: 'Orders today', value: '4,204' },
  {
    label: 'Status',
    value: 'Healthy',
    valueEffect: { textSize: '16px', color: 'success:lighten:2' },
  },
  { label: 'Failing', value: 2 },
  { label: 'Success rate', value: 98.2, suffix: '%' },
];

export const LabelsLineUp: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders four figures, one of them a word drawn smaller than the numbers ("Healthy", 16px). Every figure\'s row is as tall as the tallest, so all four labels start on one line, and the smaller word sits at the bottom of its row, just over its label.',
      },
    },
  },
  render: () => (
    <div style={{ width: 720 }}>
      <ReqoreStatisticGroup items={BAND_FIGURES} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const group = groupIn(canvasElement);
    const tops = (selector: string) =>
      Array.from(group.querySelectorAll<HTMLElement>(selector)).map(
        (element) => element.getBoundingClientRect().top
      );
    const heights = () =>
      Array.from(group.querySelectorAll<HTMLElement>('.reqore-statistic-value-row')).map(
        (row) => row.getBoundingClientRect().height
      );

    await waitFor(() => {
      const labels = tops('.reqore-statistic-label');

      expect(labels).toHaveLength(4);
      expect(Math.max(...labels) - Math.min(...labels)).toBeLessThanOrEqual(0.5);
      expect(Math.max(...heights()) - Math.min(...heights())).toBeLessThanOrEqual(0.5);
    });
    // The small word sits low in its row, by its label, not at its top.
    const status = items(group)[1];
    const row = status.querySelector<HTMLElement>('.reqore-statistic-value-row')!;
    const word = status.querySelector<HTMLElement>('.reqore-statistic-value')!;

    expect(word.getBoundingClientRect().top - row.getBoundingClientRect().top).toBeGreaterThan(4);
    expect(
      row.getBoundingClientRect().bottom - word.getBoundingClientRect().bottom
    ).toBeLessThanOrEqual(6);
  },
};

/** A line of points across the footer's width, as a host draws a sparkline. */
const Sparkline = ({ points, label }: { points: number[]; label: string }) => {
  const top = Math.max(...points);
  const line = points
    .map((point, index) => `${(index / (points.length - 1)) * 100},${24 - (point / top) * 22}`)
    .join(' ');

  return (
    <svg
      role='img'
      aria-label={label}
      viewBox='0 0 100 24'
      preserveAspectRatio='none'
      style={{ display: 'block', width: '100%', height: 24 }}
    >
      <polyline
        points={line}
        fill='none'
        stroke='currentColor'
        strokeOpacity={0.6}
        strokeWidth={1.5}
        vectorEffect='non-scaling-stroke'
      />
    </svg>
  );
};

/** Figures of which one holds more than the others, each with a footer under it. */
const FOOTER_FIGURES: IReqoreStatisticGroupItem[] = [
  {
    label: 'Orders today',
    value: '4,204',
    footer: <Sparkline label='Orders, hour by hour' points={[3, 5, 4, 8, 7, 11, 9, 14]} />,
  },
  {
    label: 'Disk used',
    value: 72,
    suffix: '%',
    description: 'Of 2 TB, on the archive volume since its last clean-up',
    footer: <ReqoreProgress fluid size='micro' value={72} intent='warning' />,
  },
  {
    label: 'Failing',
    value: 2,
    footer: <Sparkline label='Failures, hour by hour' points={[6, 4, 5, 2, 3, 2, 1, 2]} />,
  },
  {
    label: 'Success rate',
    value: 98.2,
    suffix: '%',
    footer: <ReqoreProgress fluid size='micro' value={98.2} intent='success' />,
  },
];

export const FootersLineUp: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders four figures with a footer each, two sparklines and two bars; one figure holds a two-line description the others do not. Every figure is as tall as its tile, so the four footers sit on one line at the bottom of the strip, each as wide as its figure.',
      },
    },
  },
  render: () => (
    <div style={{ width: 720 }}>
      <ReqoreStatisticGroup items={FOOTER_FIGURES} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const group = groupIn(canvasElement);
    const footers = () =>
      Array.from(group.querySelectorAll<HTMLElement>('.reqore-statistic-footer'));

    await waitFor(() => {
      expect(footers()).toHaveLength(4);
      // The figure with a description is taller than its content would make the others.
      const description = group.querySelector<HTMLElement>('.reqore-statistic-description')!;

      expect(description.getBoundingClientRect().height).toBeGreaterThan(20);
      const bottoms = footers().map((footer) => footer.getBoundingClientRect().bottom);

      expect(Math.max(...bottoms) - Math.min(...bottoms)).toBeLessThanOrEqual(0.5);
    });
    items(group).forEach((tile) => {
      const statistic = tile.querySelector<HTMLElement>('.reqore-statistic')!;
      const footer = tile.querySelector<HTMLElement>('.reqore-statistic-footer')!;
      const content = getComputedStyle(tile);
      const inner = tile.getBoundingClientRect().bottom - parseFloat(content.paddingBottom);

      // Each figure fills its tile down to the tile's padding, its footer at the bottom of it.
      expect(Math.abs(statistic.getBoundingClientRect().bottom - inner)).toBeLessThanOrEqual(0.5);
      expect(Math.abs(footer.getBoundingClientRect().bottom - inner)).toBeLessThanOrEqual(0.5);
      // As wide as its figure.
      expect(
        Math.abs(footer.getBoundingClientRect().width - statistic.getBoundingClientRect().width)
      ).toBeLessThanOrEqual(0.5);
    });
    // The sparkline and the bar are drawn, not collapsed.
    footers().forEach((footer) => {
      expect(footer.firstElementChild!.getBoundingClientRect().width).toBeGreaterThan(100);
      expect(footer.firstElementChild!.getBoundingClientRect().height).toBeGreaterThan(0);
    });
  },
};

/** A strip's figures, the last one already known while the others are still coming. */
const COMING_FIGURES: IReqoreStatisticGroupItem[] = [
  { label: 'Orders today', value: '4,204', trend: { direction: 'up', value: '+12%' } },
  { label: 'Failing', value: 2, trend: { direction: 'down', value: '−1' } },
  { label: 'Success rate', value: 98.2, suffix: '%', trend: { direction: 'up', value: '+0.4' } },
  { label: 'Workers', value: 12, skeleton: false },
];

export const FiguresStillComing: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders a strip whose figures are still coming above the same strip arrived. The strip still coming is busy; three of its figures are pulsing bars under their labels and the fourth, known already, is drawn. Labels sit at the same place in both strips, so nothing moves when the figures arrive.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical gapSize='big' style={{ width: 720 }}>
      <ReqoreStatisticGroup className='strip-coming' skeleton items={COMING_FIGURES} />
      <ReqoreStatisticGroup className='strip-arrived' items={COMING_FIGURES} />
    </ReqoreControlGroup>
  ),
  play: async ({ canvasElement }) => {
    const coming = groupIn(canvasElement, '.strip-coming');
    const arrived = groupIn(canvasElement, '.strip-arrived');
    const offsets = (group: HTMLElement) =>
      Array.from(group.querySelectorAll<HTMLElement>('.reqore-statistic-label')).map(
        (label) => label.getBoundingClientRect().top - group.getBoundingClientRect().top
      );

    await waitFor(() => {
      expect(coming).toHaveAttribute('aria-busy', 'true');
      expect(offsets(coming)).toHaveLength(4);
    });
    offsets(coming).forEach((offset, index) =>
      expect(Math.abs(offset - offsets(arrived)[index])).toBeLessThanOrEqual(1)
    );
    expect(
      Math.abs(coming.getBoundingClientRect().height - arrived.getBoundingClientRect().height)
    ).toBeLessThanOrEqual(1);
    // Three figures still coming, the fourth drawn.
    const busy = items(coming).map((tile) =>
      tile.querySelector('.reqore-statistic')!.getAttribute('aria-busy')
    );

    expect(busy).toEqual(['true', 'true', 'true', null]);
    expect(items(coming)[3].querySelector('.reqore-statistic-value')!.textContent).toBe('12');
  },
};

/** A share drawn as a ring: what leads a strip without being one of its figures. */
const ShareRing = ({ share, label }: { share: number; label: string }) => {
  const theme = useReqoreTheme();
  const circumference = 2 * Math.PI * 15.9;

  return (
    <ReqoreControlGroup vertical horizontalAlign='center' verticalAlign='center' className='ring'>
      <svg
        viewBox='0 0 36 36'
        width={72}
        height={72}
        role='img'
        aria-label={`${label}: ${share}%`}
      >
        <circle
          cx='18'
          cy='18'
          r='15.9'
          fill='none'
          stroke={theme.intents.muted}
          strokeWidth='3'
        />
        <circle
          cx='18'
          cy='18'
          r='15.9'
          fill='none'
          stroke={theme.intents.success}
          strokeWidth='3'
          strokeDasharray={`${(share / 100) * circumference} ${circumference}`}
          transform='rotate(-90 18 18)'
        />
        <text x='18' y='21' textAnchor='middle' fontSize='8' fill='currentColor'>
          {share}%
        </text>
      </svg>
      <ReqoreP size='small'>{label}</ReqoreP>
    </ReqoreControlGroup>
  );
};

const leadingOf = (group: HTMLElement) =>
  group.querySelector<HTMLElement>(':scope > .reqore-statistic-group-leading')!;

export const ALeadingNodeBesideTheFigures: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders a strip led by a ring chart of a share, which is not one of its figures, twice. In a wide strip the ring is the first cell of the row, at least 200px wide and as tall as the figures, with a hairline after it. In a 360px strip that folds two figures to a row, the ring takes a row of its own and the figures sit two to a row under it, each row with a line above it.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical gapSize='big'>
      <div style={{ width: 960 }}>
        <ReqoreStatisticGroup
          className='strip-wide'
          leading={<ShareRing share={97} label='Met their SLA' />}
          items={FIGURES.slice(0, 4)}
        />
      </div>
      <div style={{ width: 360 }}>
        <ReqoreStatisticGroup
          className='strip-folded'
          narrowLayout='wrap'
          leading={<ShareRing share={97} label='Met their SLA' />}
          items={FIGURES.slice(0, 4)}
        />
      </div>
    </ReqoreControlGroup>
  ),
  play: async ({ canvasElement }) => {
    const wide = groupIn(canvasElement, '.strip-wide');
    const folded = groupIn(canvasElement, '.strip-folded');

    await waitFor(() => {
      expect(items(wide)).toHaveLength(4);
      expect(folded.getAttribute('data-narrow')).toBe('true');
    });

    // wide: the first cell of one row, its own least width, as tall as the figures
    const ring = leadingOf(wide).getBoundingClientRect();
    const tiles = items(wide).map((tile) => tile.getBoundingClientRect());

    expect(wide.firstElementChild).toBe(leadingOf(wide));
    expect(ring.width).toBeGreaterThanOrEqual(200);
    tiles.forEach((tile) => {
      expect(Math.abs(tile.top - ring.top)).toBeLessThanOrEqual(1);
      expect(Math.abs(tile.height - ring.height)).toBeLessThanOrEqual(1);
    });
    expect(drawsHairline(leadingOf(wide))).toBe(false);
    expect(drawsHairline(items(wide)[0])).toBe(true);
    // the ring's card fills its cell
    const card = leadingOf(wide).querySelector<HTMLElement>('.ring')!.getBoundingClientRect();
    expect(ring.right - card.right).toBeGreaterThan(0);
    expect(card.width).toBeGreaterThan(ring.width * 0.7);

    // folded: the ring a row of its own, the figures two to a row under it
    const foldedRing = leadingOf(folded).getBoundingClientRect();

    const foldedWidth = folded.getBoundingClientRect().width;

    expect(Math.abs(foldedRing.width - foldedWidth)).toBeLessThanOrEqual(1);
    expect(rowsOf(folded)).toBe(2);
    items(folded).forEach((tile) =>
      expect(tile.getBoundingClientRect().top).toBeGreaterThanOrEqual(foldedRing.bottom - 1)
    );
    items(folded).forEach((tile) => expect(drawsHairline(tile)).toBe(true));
  },
};

/** How much of each of a strip's figures is in its view, as a share of the figure's width. */
const inView = (group: HTMLElement) => {
  const strip = group.getBoundingClientRect();

  return items(group).map((tile) => {
    const box = tile.getBoundingClientRect();
    const shown = Math.min(box.right, strip.right) - Math.max(box.left, strip.left);

    return Math.max(0, shown) / box.width;
  });
};

export const PeeksAtTheNextFigureOnAPhone: Story = {
  globals: PHONE_STORY.globals,
  parameters: {
    ...PHONE_STORY.parameters,
    docs: {
      description: {
        story:
          'Renders the five figures on a phone (390 px) twice. The upper strip peeks: its figures are all one width, the width at which the strip shows whole figures and 40% of the next one, so it says it scrolls before anyone tries. The lower strip does not peek, and the figure its edge cuts is cut wherever the edge falls.',
      },
    },
  },
  render: () => (
    <div style={{ padding: '0 16px', maxWidth: PHONE_VIEWPORT.width, boxSizing: 'border-box' }}>
      <ReqoreControlGroup vertical gapSize='big' fluid>
        <ReqoreStatisticGroup className='strip-peeks' peek items={FIGURES} />
        <ReqoreStatisticGroup className='strip-plain' items={FIGURES} />
      </ReqoreControlGroup>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await withViewport(PHONE_VIEWPORT.width, PHONE_VIEWPORT.height, async () => {
      const peeks = groupIn(canvasElement, '.strip-peeks');
      const plain = groupIn(canvasElement, '.strip-plain');

      await waitFor(() => expect(peeks.getAttribute('data-peek')).toBe('true'));
      expect(plain.hasAttribute('data-peek')).toBe(false);
      expect(peeks.scrollWidth).toBeGreaterThan(peeks.clientWidth);

      // one width for every figure
      const widths = items(peeks).map((tile) => tile.getBoundingClientRect().width);
      widths.forEach((width) => expect(Math.abs(width - widths[0])).toBeLessThanOrEqual(1));

      // whole figures, then 40% of the next, then none
      const shown = inView(peeks);
      const whole = shown.filter((share) => share > 0.99).length;

      expect(whole).toBeGreaterThanOrEqual(1);
      expect(shown.slice(0, whole).every((share) => share > 0.99)).toBe(true);
      expect(shown[whole]).toBeGreaterThan(0.33);
      expect(shown[whole]).toBeLessThan(0.47);
      shown.slice(whole + 1).forEach((share) => expect(share).toBe(0));
    });
  },
};

export const ALargerFigureStillFits: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders the same four figures drawn at a size of the strip\'s own, 36px, larger than their size\'s 24px headings, in an 1100px strip and in a 480px one, over the same 480px strip set to 30px. In the wide strip every figure is 36px; in the narrow ones they are all drawn at one smaller size at which each is whole, the same in both: how large a figure is set to be does not change how large it can be there.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical gapSize='big'>
      <div style={{ width: 1100 }}>
        <ReqoreStatisticGroup className='strip-roomy' figureSize={36} items={FIT_FIGURES} />
      </div>
      <div style={{ width: 480 }}>
        <ReqoreStatisticGroup className='strip-tight' figureSize={36} items={FIT_FIGURES} />
      </div>
      <div style={{ width: 480 }}>
        <ReqoreStatisticGroup className='strip-smaller' figureSize={30} items={FIT_FIGURES} />
      </div>
    </ReqoreControlGroup>
  ),
  play: async ({ canvasElement }) => {
    const roomy = groupIn(canvasElement, '.strip-roomy');
    const tight = groupIn(canvasElement, '.strip-tight');

    await waitFor(() => {
      expect(figureSizes(roomy)).toEqual([36, 36, 36, 36]);
      const sizes = figureSizes(tight);

      expect(new Set(sizes).size).toBe(1);
      expect(sizes[0]).toBeLessThan(36);
      expect(sizes[0]).toBeGreaterThanOrEqual(16);
      expectFiguresWhole(tight);
      expect(figureSizes(groupIn(canvasElement, '.strip-smaller'))).toEqual(sizes);
    });
    expectFiguresWhole(roomy);
  },
};
