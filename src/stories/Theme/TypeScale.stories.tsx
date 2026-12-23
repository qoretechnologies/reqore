import { StoryObj } from '@storybook/react';
import { ReactNode, useState } from 'react';
import { createPortal } from 'react-dom';
import { expect, waitFor } from 'storybook/test';
import {
  CONTROL_TEXT_FROM_SIZE,
  HEADER_LEVEL_TO_PX,
  SIZE_TO_PX,
  TAG_TEXT_FROM_SIZE,
  TEXT_FROM_SIZE,
} from '../../constants/sizes';
import { IReqoreTheme, IReqoreTypeScale } from '../../constants/theme';
import ReqoreUIProvider from '../../containers/UIProvider';
import {
  ReqoreButton,
  ReqoreCallout,
  ReqoreContent,
  ReqoreControlGroup,
  ReqoreH3,
  ReqoreInput,
  ReqoreLayoutContent,
  ReqoreP,
  ReqorePanel,
  ReqoreSelect,
  ReqoreSpan,
  ReqoreTable,
  ReqoreTabs,
  ReqoreTag,
  ReqoreTypeScaleScope,
} from '../../index';
import { StoryMeta } from '../utils';

const meta = {
  title: 'Theme/Type scale',
  component: ReqoreUIProvider,
} as StoryMeta<typeof ReqoreUIProvider>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A smaller scale: 13px running text at line height 1.45, 12px table headers, smaller controls. */
const SMALLER_TYPE_SCALE: IReqoreTypeScale = {
  text: { micro: 10, tiny: 12, small: 13, normal: 14, big: 16, huge: 20, massive: 28 },
  control: { micro: 10, tiny: 11, small: 12, normal: 13, big: 15, huge: 18, massive: 21 },
  tag: { micro: 10, tiny: 11, small: 12, normal: 13, big: 15, huge: 18, massive: 21 },
  lineHeight: 1.45,
};

const DEFAULT_THEME: Partial<IReqoreTheme> = { main: '#121212' };
const SMALLER_THEME: Partial<IReqoreTheme> = { main: '#121212', typeScale: SMALLER_TYPE_SCALE };

const TABLE_DATA = [
  { id: 1, order: 'Order #48213', carrier: 'Parcel', status: 'Shipped' },
  { id: 2, order: 'Order #48214', carrier: 'Freight', status: 'Waiting' },
];

const TABLE_COLUMNS = [
  { dataId: 'order', header: { label: 'Order' }, grow: 2 },
  { dataId: 'carrier', header: { label: 'Carrier' }, grow: 1 },
  { dataId: 'status', header: { label: 'Status' }, grow: 1 },
];

const Specimen = () => (
  <ReqoreControlGroup vertical gapSize='big' fluid>
    <ReqoreP size='small' className='specimen-paragraph'>
      Two labels were printed for one order thirty seconds apart. The second one replaced the
      first at the carrier, so the parcel left with the label the warehouse never saw.
    </ReqoreP>
    <ReqoreP size='small'>
      <ReqoreSpan size='small' className='specimen-span'>
        A span inside the paragraph
      </ReqoreSpan>
    </ReqoreP>
    <ReqoreControlGroup fluid={false}>
      <ReqoreButton size='small' className='specimen-button-small' icon='PlayLine'>
        Resume
      </ReqoreButton>
      <ReqoreButton size='small' intent='info'>
        Resend label
      </ReqoreButton>
      <ReqoreButton className='specimen-button-normal'>Normal button</ReqoreButton>
    </ReqoreControlGroup>
    <ReqoreControlGroup fluid={false}>
      <ReqoreTag size='tiny' label='Duplicate' intent='danger' className='specimen-tag-tiny' />
      <ReqoreTag size='small' label='Carrier: Parcel' className='specimen-tag-small' />
      <ReqoreTag label='L-20931' className='specimen-tag-normal' />
    </ReqoreControlGroup>
    <ReqoreTabs
      size='small'
      className='specimen-tabs'
      activeTab='overview'
      tabs={[
        { id: 'overview', label: 'Overview' },
        { id: 'history', label: 'History' },
        { id: 'labels', label: 'Labels' },
      ]}
    />
    <ReqoreInput
      size='small'
      className='specimen-input'
      value='Resend the label'
      onChange={() => undefined}
    />
    {/* A callout with no label: its own size on a scale, 1.2 times it without one. */}
    <ReqoreCallout size='small' className='specimen-callout'>
      Labels print again only once the carrier confirms the first one.
    </ReqoreCallout>
    <ReqoreTable
      size='small'
      className='specimen-table'
      columns={TABLE_COLUMNS as any}
      data={TABLE_DATA}
      height={140}
    />
  </ReqoreControlGroup>
);

const Side = ({
  label,
  className,
  theme,
  children,
}: {
  label: string;
  className: string;
  theme: Partial<IReqoreTheme>;
  children: ReactNode;
}) => (
  <div className={className} style={{ padding: 24, flex: '1 1 420px', minWidth: 0 }}>
    <ReqoreUIProvider theme={theme}>
      <ReqoreLayoutContent>
        <ReqoreContent style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <ReqoreP size='tiny' effect={{ uppercase: true, spaced: 1, opacity: 0.6 }}>
            {label}
          </ReqoreP>
          {children}
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  </div>
);

/** Each element the play measures: its selector, the size it renders at, and its scale. */
const MEASURED: {
  name: string;
  selector: string;
  kind: keyof Omit<IReqoreTypeScale, 'lineHeight'>;
  size: keyof typeof TEXT_FROM_SIZE;
  /** Its px on Reqore's own scale, where that is not the scale's step. */
  defaultPx?: number;
}[] = [
  { name: 'paragraph', selector: '.specimen-paragraph', kind: 'text', size: 'small' },
  { name: 'span', selector: '.specimen-span', kind: 'text', size: 'small' },
  { name: 'small button', selector: '.specimen-button-small', kind: 'control', size: 'small' },
  { name: 'normal button', selector: '.specimen-button-normal', kind: 'control', size: 'normal' },
  { name: 'tiny tag', selector: '.specimen-tag-tiny', kind: 'tag', size: 'tiny' },
  { name: 'small tag', selector: '.specimen-tag-small', kind: 'tag', size: 'small' },
  {
    name: 'tab',
    selector: '.specimen-tabs .reqore-tabs-list-item',
    kind: 'control',
    size: 'small',
  },
  { name: 'input', selector: '.specimen-input', kind: 'control', size: 'small' },
  // Its own size on the scale (1.2 times it drew 15.6px on a 13px body); as before without one.
  {
    name: 'callout without a label',
    selector: '.specimen-callout .reqore-callout-content',
    kind: 'text',
    size: 'small',
    defaultPx: 14.4, // 12px × 1.2
  },
  // A table's header cells are one size below the table's: `tiny` for a `small` table.
  {
    name: 'table header cell',
    selector: '.specimen-table .reqore-table-header-cell .reqore-button-text-content.reqore-active',
    kind: 'text',
    size: 'tiny',
  },
  {
    name: 'table cell',
    selector: '.specimen-table .reqore-table-cell',
    kind: 'text',
    size: 'small',
  },
];

const DEFAULT_SCALE = {
  text: TEXT_FROM_SIZE,
  control: CONTROL_TEXT_FROM_SIZE,
  tag: TAG_TEXT_FROM_SIZE,
};

/** The fixed-height boxes the line height must not grow, and the height each keeps. */
const FIXED_HEIGHTS: [string, string][] = [
  ['.specimen-button-small', `${SIZE_TO_PX.small}px`],
  ['.specimen-button-normal', `${SIZE_TO_PX.normal}px`],
  ['.specimen-input', `${SIZE_TO_PX.small}px`],
];

const find = (root: HTMLElement, selector: string) => {
  const element = root.querySelector<HTMLElement>(selector);

  if (!element) {
    throw new Error(`${selector} is not rendered`);
  }

  return element;
};

/** How far the centre of `inner`'s text sits from the centre of `outer`, in px. */
const offCentre = (outer: HTMLElement, inner: HTMLElement) => {
  const o = outer.getBoundingClientRect();
  const i = inner.getBoundingClientRect();

  return Math.abs(o.top + o.height / 2 - (i.top + i.height / 2));
};

export const SmallerTypeScale: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Renders a paragraph, a span, buttons, tags, tabs, an input, a callout without a label and a small table twice: on the left at Reqore's own type scale, on the right under `theme.typeScale` with 13px running text at line height 1.45, 12px controls and 12px table headers. The callout's words are its own size under the type scale (13px on the right), where 1.2 times it drew 15.6px; on Reqore's own scale it is 1.2 times its size, as before. Buttons, inputs, tags and table rows keep their heights on both sides, with their text centred.",
      },
    },
  },
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', background: '#0c0c0e' }}>
      <Side label="Reqore's own scale (default)" className='story-default' theme={DEFAULT_THEME}>
        <Specimen />
      </Side>
      <Side label='theme.typeScale' className='story-smaller' theme={SMALLER_THEME}>
        <Specimen />
      </Side>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const sides = await waitFor(() => ({
      default: find(canvasElement, '.story-default'),
      smaller: find(canvasElement, '.story-smaller'),
      // Wait for the table, the last thing to mount, on both sides.
      tables: [
        find(canvasElement, '.story-default .specimen-table .reqore-table-cell'),
        find(canvasElement, '.story-smaller .specimen-table .reqore-table-cell'),
      ],
    }));

    for (const { name, selector, kind, size, defaultPx } of MEASURED) {
      await expect(
        getComputedStyle(find(sides.smaller, selector)).fontSize,
        `${name} on the smaller scale`
      ).toBe(`${SMALLER_TYPE_SCALE[kind][size]}px`);
      await expect(
        getComputedStyle(find(sides.default, selector)).fontSize,
        `${name} on the default scale`
      ).toBe(`${defaultPx ?? DEFAULT_SCALE[kind][size]}px`);
    }

    // Running text takes the theme's line height on the smaller side; the default names none.
    await expect(
      parseFloat(getComputedStyle(find(sides.smaller, '.specimen-paragraph')).lineHeight),
      'paragraph line height on the smaller scale'
    ).toBeCloseTo(13 * 1.45, 1);
    await expect(
      getComputedStyle(find(sides.default, '.specimen-paragraph')).lineHeight,
      'paragraph line height on the default scale'
    ).toBe('normal');

    // A box with a fixed height keeps it, and its text stays centred in it, on both sides.
    for (const side of [sides.default, sides.smaller]) {
      for (const [selector, height] of FIXED_HEIGHTS) {
        await expect(getComputedStyle(find(side, selector)).height, selector).toBe(height);
      }

      /* A button's label slides in (a transform on the label itself), so its line box is
         measured on the label's wrapper. */
      for (const [box, text] of [
        ['.specimen-button-small', '.reqore-button-text-content.reqore-active'],
        ['.specimen-button-normal', '.reqore-button-text-content.reqore-active'],
      ]) {
        const outer = find(side, box);
        const label = find(outer, text).parentElement as HTMLElement;

        await expect(offCentre(outer, label), `${box} label centred`).toBeLessThan(1.5);
      }

      for (const box of ['.specimen-tag-tiny', '.specimen-tag-small', '.specimen-tag-normal']) {
        const outer = find(side, box);

        await expect(
          offCentre(outer, find(outer, '.reqore-tag-content')),
          `${box} label centred`
        ).toBeLessThan(1.5);
      }

      const tableRow = find(side, '.specimen-table .reqore-table-row');
      await expect(Math.round(tableRow.getBoundingClientRect().height), 'table row').toBe(
        SIZE_TO_PX.small + 1
      );
    }
  },
};

/** A card-title size and weight; a dialog's title, 20px, is shown in Dialogs/Drawer · Title Sizes From The Theme. */
const EXAMPLE_HEADINGS: Partial<IReqoreTheme> = {
  ...SMALLER_THEME,
  typeScale: { ...SMALLER_TYPE_SCALE, heading: { 3: 16 }, headingWeight: 600 },
};

const Headings = () => (
  <ReqoreControlGroup vertical gapSize='big' fluid>
    <ReqoreH3 className='specimen-h3'>Order sync</ReqoreH3>
    <ReqorePanel label='Customers' className='specimen-panel' flat={false} fitLabel={false}>
      <ReqoreP size='small'>A normal panel: its title is a level 3 heading.</ReqoreP>
    </ReqorePanel>
  </ReqoreControlGroup>
);

export const HeadingsOnTheScale: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Renders a level 3 heading and a normal panel's title twice: on the left at Reqore's own heading sizes (19px, the browser's bold), on the right under a theme's own `theme.typeScale.heading` (`{ 3: 16 }`) with `headingWeight: 600`. Both take the theme's px and weight; a theme that names no heading sizes renders as before. These are a card-title size and weight; a drawer's or modal's own title takes `dialogHeading`.",
      },
    },
  },
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', background: '#0c0c0e' }}>
      <Side label="Reqore's own heading sizes" className='story-default' theme={DEFAULT_THEME}>
        <Headings />
      </Side>
      <Side label='typeScale.heading' className='story-scaled' theme={EXAMPLE_HEADINGS}>
        <Headings />
      </Side>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const style = (side: string, selector: string) =>
      getComputedStyle(find(canvasElement, `.${side} ${selector}`));

    await waitFor(() => find(canvasElement, '.story-scaled .specimen-panel .reqore-heading'));
    for (const selector of ['.specimen-h3', '.specimen-panel .reqore-heading']) {
      await expect(style('story-default', selector).fontSize, selector).toBe(
        `${HEADER_LEVEL_TO_PX[3]}px`
      );
      await expect(style('story-default', selector).fontWeight, selector).toBe('700');
      await expect(style('story-scaled', selector).fontSize, selector).toBe('16px');
      await expect(style('story-scaled', selector).fontWeight, selector).toBe('600');
    }
  },
};

/** A form's text sizes, for one part of a page: 14px words on small (32px) controls, and on the
 *  small tags a select draws its value in. */
const FORM_TYPE_SCALE: IReqoreTypeScale = {
  control: { small: 14 },
  text: { small: 14 },
  tag: { small: 14 },
};

const SHIP_FROM = [
  { value: 'Warehouse A' },
  { value: 'Warehouse B' },
  { value: 'Drop-ship partner' },
];

/** The same small form: its inputs, a select, and a group of buttons inside a group. */
const SmallForm = ({
  label,
  className,
  typeScale,
}: {
  label: string;
  className: string;
  typeScale?: IReqoreTypeScale;
}) => (
  <ReqorePanel
    label={label}
    className={className}
    flat={false}
    customTheme={typeScale ? { typeScale } : undefined}
    style={{ flex: '1 1 320px', minWidth: 0 }}
  >
    <ReqoreControlGroup vertical fluid>
      <ReqoreInput
        size='small'
        className='form-input'
        value='Order 48213'
        onChange={() => {}}
        fluid
      />
      <ReqoreSelect
        size='small'
        className='form-select'
        items={SHIP_FROM}
        value='Warehouse B'
        selectedItemSize='small'
        onValueChange={() => {}}
      />
      <ReqoreControlGroup className='form-actions'>
        <ReqoreButton size='small' className='form-save' intent='success'>
          Save order
        </ReqoreButton>
        <ReqoreButton size='small' className='form-cancel'>
          Cancel
        </ReqoreButton>
      </ReqoreControlGroup>
      <ReqoreSpan size='small' className='form-words'>
        Saved a minute ago
      </ReqoreSpan>
    </ReqoreControlGroup>
  </ReqorePanel>
);

/** The innermost element whose own words are `text`. */
const wordsOf = (root: HTMLElement, text: string) => {
  const element = Array.from(root.querySelectorAll<HTMLElement>('*'))
    .filter((candidate) => candidate.textContent?.trim() === text)
    .pop();

  if (!element) {
    throw new Error(`"${text}" is not rendered`);
  }

  return element;
};

export const AFormGivenItsTextSizes: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Renders the same small form twice under one provider: an input, a select, a group of buttons inside a group and a line of words, at size `small` (32px controls). The right-hand panel's `customTheme` carries a `typeScale` of 14px for small controls, text and tags, and everything inside it, however deep, draws its words at 14px, the select's value included, while the controls stay 32px tall; the left-hand panel has none and keeps the theme's 12px controls and 13px tags.",
      },
    },
  },
  render: () => (
    <ReqoreControlGroup
      gapSize='big'
      fluid
      wrap
      verticalAlign='flex-start'
      style={{ maxWidth: 960 }}
    >
      <SmallForm label="The theme's sizes" className='form-plain' />
      <SmallForm label='Its own type scale' className='form-scaled' typeScale={FORM_TYPE_SCALE} />
    </ReqoreControlGroup>
  ),
  play: async ({ canvasElement }) => {
    const [plain, scaled] = await waitFor(() => [
      find(canvasElement, '.form-plain'),
      find(canvasElement, '.form-scaled'),
    ]);

    // `px`: whether the form has its own type scale
    for (const [form, px] of [
      [plain, false],
      [scaled, true],
    ] as const) {
      const control = px ? 14 : CONTROL_TEXT_FROM_SIZE.small;
      const sizes = {
        input: getComputedStyle(find(form, 'input')).fontSize,
        select: getComputedStyle(wordsOf(form, 'Warehouse B')).fontSize,
        save: getComputedStyle(wordsOf(form, 'Save order')).fontSize,
        cancel: getComputedStyle(wordsOf(form, 'Cancel')).fontSize,
        words: getComputedStyle(find(form, '.form-words')).fontSize,
      };
      await expect(sizes).toEqual({
        input: `${control}px`,
        select: `${px ? 14 : TAG_TEXT_FROM_SIZE.small}px`,
        save: `${control}px`,
        cancel: `${control}px`,
        words: `${px ? 14 : TEXT_FROM_SIZE.small}px`,
      });

      // the controls keep their height: only their words are bigger
      await expect(Math.round(find(form, 'input').getBoundingClientRect().height)).toBe(
        SIZE_TO_PX.small
      );
      await expect(Math.round(find(form, '.form-save').getBoundingClientRect().height)).toBe(
        SIZE_TO_PX.small
      );
    }
  },
};

/** The rows a form draws in a tree of its own and puts in a slot of the panel with a portal. */
const RowsFromElsewhere = ({ slot, scoped }: { slot: HTMLElement | null; scoped: boolean }) => {
  if (!slot) {
    return null;
  }

  const rows = (
    <ReqoreControlGroup vertical fluid>
      <ReqoreInput size='small' value='Order 48213' onChange={() => {}} fluid />
      <ReqoreSpan size='small' className='form-words'>
        Saved a minute ago
      </ReqoreSpan>
    </ReqoreControlGroup>
  );

  return createPortal(
    scoped ? <ReqoreTypeScaleScope typeScale={FORM_TYPE_SCALE}>{rows}</ReqoreTypeScaleScope> : rows,
    slot
  );
};

/** A panel with a type scale and an empty slot, and beside it in the tree the rows put into it. */
const PanelFilledFromElsewhere = ({
  label,
  className,
  scoped,
}: {
  label: string;
  className: string;
  scoped: boolean;
}) => {
  const [slot, setSlot] = useState<HTMLDivElement | null>(null);

  return (
    <div style={{ flex: '1 1 320px', minWidth: 0 }}>
      <ReqorePanel
        label={label}
        className={className}
        flat={false}
        customTheme={{ typeScale: FORM_TYPE_SCALE }}
      >
        <div ref={setSlot} />
      </ReqorePanel>
      <RowsFromElsewhere slot={slot} scoped={scoped} />
    </div>
  );
};

export const RowsPutInPlaceTakeTheirScopesSizes: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Renders two panels whose `customTheme` carries a 14px type scale for small controls and text. The rows inside each (an input and a line of words, at size `small`) are drawn in a tree of their own and put into the panel with a portal, so they take nothing from it: the left rows keep the theme's 12px. The right rows are wrapped in `ReqoreTypeScaleScope` with the panel's type scale and draw their words at 14px.",
      },
    },
  },
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, maxWidth: 960 }}>
      <PanelFilledFromElsewhere label='Rows put in place' className='rows-plain' scoped={false} />
      <PanelFilledFromElsewhere label='Rows in a scope' className='rows-scoped' scoped />
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const [name, px] of [
      ['.rows-plain', false],
      ['.rows-scoped', true],
    ] as const) {
      const panel = await waitFor(() => find(canvasElement, name));
      // drawn inside the panel on the page
      const input = await waitFor(() => find(panel, 'input'));
      await expect(getComputedStyle(input).fontSize).toBe(
        `${px ? 14 : CONTROL_TEXT_FROM_SIZE.small}px`
      );
      await expect(getComputedStyle(find(panel, '.form-words')).fontSize).toBe(
        `${px ? 14 : TEXT_FROM_SIZE.small}px`
      );
    }
  },
};
