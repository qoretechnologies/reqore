import { StoryObj } from '@storybook/react';
import { CSSProperties } from 'react';
import { expect, waitFor } from 'storybook/test';
import ReqoreControlGroup from '../../components/ControlGroup';
import {
  DESCRIPTION_LIST_LABEL_COLUMN_VAR,
  IReqoreDescriptionListProps,
  ReqoreDescriptionList,
} from '../../components/DescriptionList';
import { StoryRowBox } from '../utils/rowBoxes';
import { PHONE_STORY } from '../utils/touchScreen';
import { ReqoreSpan } from '../../components/Span';
import ReqoreTag from '../../components/Tag';
import { ReqoreButton, ReqoreDropdown } from '../../index';
import { StoryMeta } from '../utils';

const meta = {
  title: 'Display/Description List',
  component: ReqoreDescriptionList,
} as StoryMeta<typeof ReqoreDescriptionList>;

export default meta;
type Story = StoryObj<typeof meta>;

const lifecycleItems: IReqoreDescriptionListProps['items'] = [
  {
    key: 'created',
    label: 'Created',
    content: '5/16/2026, 11:00 PM · 1 day ago',
  },
  {
    key: 'started',
    label: 'Started',
    content: '5/16/2026, 11:00 PM · 1 day ago',
  },
  {
    key: 'completed',
    label: 'Completed',
    content: '5/17/2026, 12:00 AM · 1 day ago',
  },
  {
    key: 'duration',
    label: 'Duration',
    content: '1h',
  },
];

export const Basic: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders DescriptionList in its default configuration.',
      },
    },
  },
  args: {
    label: 'Lifecycle',
    icon: 'TimeLine',
    items: lifecycleItems,
  },
};

export const WithIntents: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders DescriptionList across a set of intents.',
      },
    },
  },
  args: {
    label: 'Pages',
    icon: 'FileTextLine',
    items: [
      {
        key: 'crawled',
        label: 'Crawled',
        content: '412 / 500 max',
        intent: 'success',
      },
      {
        key: 'skipped',
        label: 'Skipped',
        content: (
          <>
            18 <ReqoreSpan effect={{ opacity: 0.55 }}>(unchanged since last crawl)</ReqoreSpan>
          </>
        ),
        intent: 'info',
      },
      {
        key: 'failed',
        label: 'Failed',
        content: '3',
        intent: 'danger',
      },
    ],
  },
};

export const WithLabelAndContentIntents: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders DescriptionList with distinct intents applied to the label and content.',
      },
    },
  },
  args: {
    label: 'Pages',
    icon: 'FileTextLine',
    description:
      '`labelIntent` / `contentIntent` tint the text independently of the row `intent` (which only drives the leading icon).',
    items: [
      {
        key: 'crawled',
        label: 'Crawled',
        content: '412 / 500 max',
        intent: 'success',
        contentIntent: 'success',
      },
      {
        key: 'skipped',
        label: 'Skipped',
        content: '18',
        labelIntent: 'info',
        contentIntent: 'muted',
      },
      {
        key: 'failed',
        label: 'Failed',
        content: '3',
        intent: 'danger',
        labelIntent: 'danger',
        contentIntent: 'danger',
      },
      {
        key: 'pending',
        label: 'Pending',
        content: '7',
        intent: 'pending',
        contentIntent: 'pending',
      },
    ],
  },
};

export const CustomIntentIcon: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders DescriptionList with a custom icon for one of the intents.',
      },
    },
  },
  args: {
    label: 'Pages',
    icon: 'FileTextLine',
    description:
      '`intentIcon` swaps the per-row glyph (still tinted by `intent`).',
    items: [
      {
        key: 'crawled',
        label: 'Crawled',
        content: '412 / 500 max',
        intent: 'success',
        intentIcon: 'ThumbUpFill',
      },
      {
        key: 'failed',
        label: 'Failed',
        content: '3',
        intent: 'danger',
        intentIcon: 'ThumbDownFill',
      },
    ],
  },
};

export const RowWithoutLabel: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders DescriptionList with a row that has no label.',
      },
    },
  },
  args: {
    label: 'Identity',
    items: [
      { key: 'name', label: 'Name', content: 'example-docs' },
      { key: 'id', label: 'ID', content: '#42' },
      {
        key: 'note',
        content: (
          <ReqoreSpan effect={{ italic: true, opacity: 0.7 }}>
            System-managed collection — read-only.
          </ReqoreSpan>
        ),
      },
    ],
  },
};

export const Sizes: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders DescriptionList at every size (tiny through huge) so the size scale is visible side by side.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical gapSize='normal' style={{ width: 560 }}>
      {(['tiny', 'small', 'normal', 'big'] as const).map((size) => (
        <ReqoreDescriptionList
          key={size}
          label={`size=${size}`}
          size={size}
          items={lifecycleItems}
        />
      ))}
    </ReqoreControlGroup>
  ),
};

export const Intents: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders DescriptionList at every intent (info, success, warning, danger, pending, muted) so the intent palette is visible side by side.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical gapSize='normal' style={{ width: 560 }}>
      {(['info', 'success', 'warning', 'danger', 'pending', 'muted'] as const).map((intent) => (
        <ReqoreDescriptionList
          key={intent}
          label={`intent=${intent}`}
          intent={intent}
          items={lifecycleItems}
        />
      ))}
    </ReqoreControlGroup>
  ),
};

export const Bordered: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders DescriptionList with a border applied.',
      },
    },
  },
  args: {
    label: 'Bordered',
    description: 'flat={false} renders the standard panel border.',
    flat: false,
    items: lifecycleItems,
  },
};

export const Square: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders DescriptionList in square (chip) mode — a fixed-size slot with no horizontal padding.',
      },
    },
  },
  args: {
    label: 'Square',
    description: 'rounded={false} drops corner radius.',
    rounded: false,
    items: lifecycleItems,
  },
};

export const Transparent: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders DescriptionList with a transparent background.',
      },
    },
  },
  args: {
    label: 'Transparent',
    transparent: true,
    flat: true,
    items: lifecycleItems,
  },
};

export const Raised: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders DescriptionList with the raised effect.',
      },
    },
  },
  args: {
    label: 'Raised',
    raised: true,
    flat: true,
    items: lifecycleItems,
  },
};

export const NoChrome: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders DescriptionList without its surrounding chrome.',
      },
    },
  },
  args: {
    transparent: true,
    flat: true,
    padded: false,
    items: lifecycleItems,
  },
  decorators: [
    (Story) => (
      <div style={{ padding: 24, width: 560 }}>
        <Story />
      </div>
    ),
  ],
};

export const WithBadgeAndActions: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders DescriptionList with a badge and inline actions.',
      },
    },
  },
  args: {
    label: 'Lifecycle',
    icon: 'TimeLine',
    badge: { label: '4 events', minimal: true },
    actions: [
      {
        icon: 'RefreshLine',
        tooltip: 'Refresh',
        minimal: true,
        flat: true,
      },
    ],
    items: lifecycleItems,
  },
};

export const PlainTextLabels: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders DescriptionList with plain-text (non-styled) labels.',
      },
    },
  },
  args: {
    label: 'Plain-text labels (uppercaseLabels=false)',
    uppercaseLabels: false,
    items: lifecycleItems,
  },
};

export const QuietLabels: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'A description list whose labels read quieter than its values, set once with `labelEffect` (`{ opacity: 0.65, weight: \'normal\' }`) instead of per row — a quiet read-only fact sheet.',
      },
    },
  },
  args: {
    label: 'Quiet labels (labelEffect)',
    uppercaseLabels: false,
    labelEffect: { opacity: 0.65, weight: 'normal' },
    items: lifecycleItems,
  },
  play: async () => {
    const label = document.querySelector('.reqore-description-list-label p') as Element;
    await expect(getComputedStyle(label).opacity).toBe('0.65');
  },
};

export const CustomTheme: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders DescriptionList with a custom theme override applied.',
      },
    },
  },
  args: {
    label: 'Custom theme',
    customTheme: { main: '#1c1c2b' },
    items: lifecycleItems,
  },
};

export const WithEffect: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders DescriptionList with a visual effect applied.',
      },
    },
  },
  args: {
    items: lifecycleItems,
    minimal: true,
    raised: true,
    size: 'small',
    flat: true,
    radiusSize: 'big',
    padded: 'huge',
    contentEffect: {
      gradient: {
        type: 'linear',
        direction: 'to bottom right',
        colors: { 0: '#222', 100: '#0d0d0d' },
      },
    },
  },
};

export const NoSeparators: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders DescriptionList without separator lines.',
      },
    },
  },
  args: {
    label: 'No separators',
    separatorOpacity: 0,
    items: lifecycleItems,
  },
};

export const LeadingTagInContent: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders DescriptionList with a leading tag inside the content.',
      },
    },
  },
  args: {
    label: 'Identity',
    icon: 'BookOpenLine',
    items: [
      {
        key: 'kind',
        label: 'Kind',
        content: (
          <>
            <ReqoreTag size='small' minimal label='RAG' intent='info' />
            <ReqoreSpan>retrieval-augmented generation</ReqoreSpan>
          </>
        ),
      },
      {
        key: 'embedding',
        label: 'Embedding',
        content: <ReqoreTag size='small' minimal label='text-embedding-3-small' />,
      },
    ],
  },
};

/*
 * A list whose values are a mix of plain text and controls. `contentSize` sizes the
 * content column for controls, which is what keeps such a list tabular: without it a
 * text row is ~18px and a button row 32px, and a button insets its own label by its
 * horizontal padding while bare text starts at the column edge — so the rows differ
 * in height AND the values never share a left edge.
 */
const mixedItems: IReqoreDescriptionListProps['items'] = [
  {
    key: 'status',
    label: 'Status',
    content: (
      <ReqoreDropdown
        size='small'
        minimal
        flat
        label='Open'
        showCaret={false}
        rightIcon='ArrowDownSLine'
        items={[{ label: 'Open', selected: true }, { label: 'Resolved' }]}
      />
    ),
  },
  { key: 'owner', label: 'Owner', content: 'owner@example.com' },
  { key: 'scope', label: 'Scope', content: 'account:1' },
  {
    key: 'links',
    label: 'Links',
    content: (
      <ReqoreButton size='small' minimal flat icon='GitBranchLine'>
        5 references
      </ReqoreButton>
    ),
  },
];

export const WithControlContent: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders DescriptionList with control content rendered.',
      },
    },
  },
  args: {
    label: 'Ticket',
    flat: true,
    size: 'small',
    contentSize: 'small',
    labelTextSize: 'tiny',
    rowPadding: 'tiny',
    labelWidth: '84px',
    items: mixedItems,
  },
  play: async ({ canvasElement }) => {
    const rows = Array.from(
      canvasElement.querySelectorAll<HTMLElement>('.reqore-description-list-row')
    );
    await expect(rows.length).toBe(4);

    /* Where the value's CONTENT starts, not where its box does. The inset is padding
       and it lands on the value itself — the button on a control row, the paragraph on
       a text row — so measure that child's padded edge. Measuring the column instead
       reads the same number for every row and proves nothing. */
    const contentLeft = (row: HTMLElement) => {
      const column = row.querySelector<HTMLElement>('.reqore-description-list-content')!;
      const value = (column.firstElementChild as HTMLElement | null) ?? column;
      return Math.round(
        value.getBoundingClientRect().left + parseFloat(getComputedStyle(value).paddingLeft)
      );
    };

    const lefts = rows.map(contentLeft);
    await expect(new Set(lefts).size, `value content starts at: ${lefts.join(', ')}`).toBe(1);

    const heights = rows.map((row) => Math.round(row.getBoundingClientRect().height));
    await expect(new Set(heights).size, `row heights: ${heights.join(', ')}`).toBe(1);
    // `rowPadding` makes that height predictable: a small control plus tiny padding
    // either side. A list a tab strip is aligned to needs to be able to state this.
    await expect(heights[0]).toBe(32 + 4 * 2);

    // `labelTextSize` keeps the longest label on one line inside `labelWidth`
    const labels = Array.from(
      canvasElement.querySelectorAll<HTMLElement>('.reqore-description-list-label')
    );
    const labelHeights = labels.map((l) => Math.round(l.getBoundingClientRect().height));
    await expect(new Set(labelHeights).size, `label heights: ${labelHeights.join(', ')}`).toBe(1);
  },
};

/**
 * The separator is painted, not laid out — so every row is the same height, including
 * the last one, which carries no separator at all.
 */
export const SeparatorDoesNotChangeRowHeight: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders DescriptionList and proves that adding a separator does not change the row height.',
      },
    },
  },
  args: {
    label: 'Lifecycle',
    flat: true,
    items: lifecycleItems,
  },
  play: async ({ canvasElement }) => {
    const heights = Array.from(
      canvasElement.querySelectorAll<HTMLElement>('.reqore-description-list-row')
    ).map((row) => Math.round(row.getBoundingClientRect().height));
    await expect(heights.length).toBeGreaterThan(1);
    await expect(new Set(heights).size, `row heights: ${heights.join(', ')}`).toBe(1);
  },
};

const EXPORT_ITEMS: IReqoreDescriptionListProps['items'] = [
  { key: 'name', label: 'Name', content: 'nightly-export' },
  { key: 'last', label: 'Last successful run', content: '5/17/2026, 12:00 AM · 1 day ago' },
  { key: 'owner', label: 'Owner', content: 'Operations' },
  { key: 'id', label: 'ID', content: '#42' },
];

const SCHEDULE_ITEMS: IReqoreDescriptionListProps['items'] = [
  { key: 'schedule', label: 'Schedule', content: 'Every night at 02:00' },
  { key: 'zone', label: 'Time zone', content: 'Europe/Prague' },
];

const RETRY_ITEMS: IReqoreDescriptionListProps['items'] = [
  { key: 'retries', label: 'Retries', content: '3, a minute apart' },
  { key: 'alert', label: 'Alert after', content: 'The second failure in a row' },
];

/** The rounded box of an element, for comparing edges. */
const box = (element: Element) => {
  const { left, right, top, bottom, width, height } = element.getBoundingClientRect();
  return {
    left: Math.round(left),
    right: Math.round(right),
    top: Math.round(top),
    bottom: Math.round(bottom),
    width: Math.round(width),
    height: Math.round(height),
  };
};

const valuesOf = (root: ParentNode) =>
  Array.from(root.querySelectorAll<HTMLElement>('.reqore-description-list-content'));

export const ValuesStartOnOneEdge: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders a list whose label column is a grid track with a 140px floor that grows to its longest label, then two lists that share one label column set once on the element around them. In each list every value starts on one edge, and the two lists start their values on the same edge.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical gapSize='big' style={{ width: 560 }}>
      <ReqoreDescriptionList
        className='own-column'
        label='Export'
        flat
        fluid
        uppercaseLabels={false}
        labelWidth='minmax(min(140px, 35%), max-content)'
        items={EXPORT_ITEMS}
      />
      <div
        className='shared-column'
        style={{ [DESCRIPTION_LIST_LABEL_COLUMN_VAR]: '120px', width: '100%' } as CSSProperties}
      >
        <ReqoreControlGroup vertical gapSize='normal' fluid>
          <ReqoreDescriptionList
            label='Schedule'
            flat
            fluid
            uppercaseLabels={false}
            labelWidth='auto'
            items={SCHEDULE_ITEMS}
          />
          <ReqoreDescriptionList
            label='When it fails'
            flat
            fluid
            uppercaseLabels={false}
            labelWidth='auto'
            items={RETRY_ITEMS}
          />
        </ReqoreControlGroup>
      </div>
    </ReqoreControlGroup>
  ),
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(valuesOf(canvasElement)).toHaveLength(8));

    // one column for the list: the longest label on one line, and every value on one edge past it
    const own = canvasElement.querySelector('.own-column')!;
    const labels = Array.from(own.querySelectorAll('.reqore-description-list-label'));
    const heights = labels.map((label) => box(label).height);
    await expect(new Set(heights).size, `label heights: ${heights.join(', ')}`).toBe(1);
    const lefts = valuesOf(own).map((value) => box(value).left);
    await expect(new Set(lefts).size, `values start at: ${lefts.join(', ')}`).toBe(1);
    const labelsRight = Math.max(
      ...labels.map((label) => box(label.querySelector('p') ?? label).right)
    );
    await expect(lefts[0]).toBeGreaterThan(labelsRight);
    await expect(box(labels[0]).width).toBeGreaterThanOrEqual(140);

    // two lists, one column: what the element around them set, the same edge in both
    const shared = canvasElement.querySelector('.shared-column')!;
    const sharedLefts = valuesOf(shared).map((value) => box(value).left);
    await expect(new Set(sharedLefts).size, `values start at: ${sharedLefts.join(', ')}`).toBe(1);
    const firstList = shared.querySelector('.reqore-description-list-body')!;
    await expect(sharedLefts[0] - box(firstList).left).toBe(120 + 8);
  },
};

const SUMMARY_ITEMS: IReqoreDescriptionListProps['items'] = [
  {
    key: 'summary',
    label: 'Summary',
    content:
      'Copies the day’s orders to the warehouse each night, then marks them sent. A run that cannot reach the warehouse tries again three times before it stops.',
  },
  { key: 'owner', label: 'Owner', content: 'Operations' },
];

/** Where a row's label and its value's first line start, down the page. */
const firstLines = (list: Element) => {
  const row = list.querySelector('[data-key="summary"]')!;
  const label = row.querySelector('.reqore-description-list-label p')!;
  const value = row.querySelector('.reqore-description-list-content p')!;
  return { label: box(label), value: box(value) };
};

export const LabelOnTheFirstLineOfItsValue: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Renders the same two rows twice in a 420px box, a value of several lines in the first. Above, the default: the label sits on the value's middle. Below, `verticalAlign='start'`: the label sits on the value's first line.",
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical gapSize='big' style={{ width: 420 }}>
      <ReqoreDescriptionList
        className='centred'
        label='Centred (default)'
        flat
        uppercaseLabels={false}
        labelWidth='96px'
        items={SUMMARY_ITEMS}
      />
      <ReqoreDescriptionList
        className='on-the-first-line'
        label='On the first line'
        flat
        uppercaseLabels={false}
        labelWidth='96px'
        verticalAlign='start'
        items={SUMMARY_ITEMS}
      />
    </ReqoreControlGroup>
  ),
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(valuesOf(canvasElement)).toHaveLength(4));

    const start = firstLines(canvasElement.querySelector('.on-the-first-line')!);
    // the value runs to several lines, and the label is on its first
    await expect(start.value.height).toBeGreaterThan(start.label.height * 2);
    await expect(Math.abs(start.label.top - start.value.top)).toBeLessThanOrEqual(1);

    const centred = firstLines(canvasElement.querySelector('.centred')!);
    const middle = (edges: { top: number; bottom: number }) => (edges.top + edges.bottom) / 2;
    await expect(Math.abs(middle(centred.label) - middle(centred.value))).toBeLessThanOrEqual(1);
    await expect(centred.label.top).toBeGreaterThan(centred.value.top + centred.label.height);
  },
};

/** In each list, whether every label is above its value, on its edge; or beside it, on one line. */
const expectStacked = async (list: Element, stacked: boolean) => {
  const body = list.querySelector('.reqore-description-list-body')!;
  await expect(body.getAttribute('data-stacked')).toBe(stacked ? 'true' : null);
  for (const row of Array.from(list.querySelectorAll('.reqore-description-list-row'))) {
    const label = box(row.querySelector('.reqore-description-list-label')!);
    const value = box(row.querySelector('.reqore-description-list-content')!);
    if (stacked) {
      await expect(value.top).toBeGreaterThanOrEqual(label.bottom);
      await expect(value.left).toBe(label.left);
      // the value takes the list's whole width
      await expect(value.width).toBe(box(body).width);
    } else {
      await expect(value.left).toBeGreaterThan(label.right);
      await expect(value.top).toBeLessThan(label.bottom);
    }
  }
};

export const StacksInANarrowBox: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Renders one list with `stackBelow={400}` in a 560px box and in a 320px box. The wide one keeps each label beside its value; the narrow one puts each label above its value, which takes the list's whole width. The width is the list's own, not the window's.",
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical gapSize='big'>
      <StoryRowBox className='wide-box' width={560} caption='A 560px box: label beside value'>
        <ReqoreDescriptionList
          label='Export'
          flat
          uppercaseLabels={false}
          stackBelow={400}
          items={EXPORT_ITEMS}
        />
      </StoryRowBox>
      <StoryRowBox className='narrow-box' width={320} caption='A 320px box: label above value'>
        <ReqoreDescriptionList
          label='Export'
          flat
          uppercaseLabels={false}
          stackBelow={400}
          items={EXPORT_ITEMS}
        />
      </StoryRowBox>
    </ReqoreControlGroup>
  ),
  play: async ({ canvasElement }) => {
    await waitFor(() =>
      expect(
        canvasElement.querySelector('.narrow-box .reqore-description-list-body')
      ).toHaveAttribute('data-stacked', 'true')
    );
    await expectStacked(canvasElement.querySelector('.wide-box')!, false);
    await expectStacked(canvasElement.querySelector('.narrow-box')!, true);
  },
};

export const StacksOnAPhone: Story = {
  tags: ['touch'],
  globals: PHONE_STORY.globals,
  parameters: {
    ...PHONE_STORY.parameters,
    docs: {
      description: {
        story:
          "Renders a list with `stackBelow={480}` across a phone's width (390px): each label is above its value, and every value takes the list's whole width.",
      },
    },
  },
  render: () => (
    <div className='phone-list'>
      <ReqoreDescriptionList
        label='Export'
        flat
        uppercaseLabels={false}
        stackBelow={480}
        items={EXPORT_ITEMS}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const list = canvasElement.querySelector('.phone-list')!;
    await waitFor(() =>
      expect(list.querySelector('.reqore-description-list-body')).toHaveAttribute(
        'data-stacked',
        'true'
      )
    );
    await expectStacked(list, true);
  },
};
