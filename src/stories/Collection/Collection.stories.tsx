import { StoryObj } from '@storybook/react';
import { ReqoreButton, ReqoreControlGroup, ReqoreVerticalSpacer } from '../..';
import { IReqoreCollectionProps, ReqoreCollection } from '../../components/Collection';
import { IReqoreColumnsProps } from '../../components/Columns';
import ReqoreTable from '../../components/Table';
import { PADDING_FROM_SIZE } from '../../constants/sizes';
import items, { bigCollection, collectionWithGroups } from '../../mock/collectionData';

import { expect, fireEvent, userEvent } from 'storybook/test';
import { waitFor } from '@testing-library/react';
import { noop } from 'lodash';
import { sleep } from '../../helpers/utils';
import { StoryMeta } from '../utils';
import { expectSearchEmptyOnOneLine } from '../utils/searchEmpty';
import { argManager, IntentArg, SizeArg } from '../utils/args';
import { ReqoreModal } from '../../components/Modal';
import { expectControlsInside } from '../utils/controlsInside';
import { StoryRowBox } from '../utils/rowBoxes';
import { PHONE_STORY } from '../utils/touchScreen';
import { expectDrawnRed, expectNotDrawnRed, openMenuItems } from '../utils/drawnRed';

import { ThemedSurfaceComparison } from '../utils/themedSurface';
export interface IColumnsStoryArgs extends IReqoreColumnsProps {
  multipleColumns?: boolean;
}

const { createArg, disableArgs } = argManager<IReqoreCollectionProps>();

const meta = {
  title: 'Collections/Collection',
  component: ReqoreCollection,
  argTypes: {
    ...createArg('stacked', {
      type: 'boolean',
      name: 'Stacked',
      description: 'If true, the collection will be stacked',
    }),
    ...createArg('maxItemHeight', {
      type: 'number',
      name: 'Max Item Height',
      description: 'Max height of the collection item',
    }),
    ...createArg('sortable', {
      type: 'boolean',
      name: 'Sortable',
      description: 'If true, the collection will be sortable',
    }),
    ...createArg('filterable', {
      type: 'boolean',
      name: 'Filterable',
      description: 'If true, the collection will be filterable',
    }),
    ...createArg('rounded', {
      type: 'boolean',
      name: 'Rounded',
      description: 'If true, the collection will be rounded when stacked',
    }),
    ...createArg('height', {
      type: 'string',
      name: 'Height',
      description: 'Height of the collection',
    }),
    ...createArg('fill', {
      type: 'boolean',
      name: 'Fill parent',
      description: 'If true, the collection will fill the parent',
    }),
    ...createArg('label', {
      type: 'string',
      name: 'Label',
      description: 'Label of the collection',
    }),
    ...disableArgs(['items', 'actions', 'bottomActions', 'size', 'customTheme', 'className']),
    ...IntentArg,
    ...SizeArg,
  },
  args: {
    selectedIcon: 'CheckLine',
    maxItemHeight: 100,
    sortable: true,
    filterable: true,
    rounded: true,
  },
} as StoryMeta<typeof ReqoreCollection>;

export default meta;
type Story = StoryObj<typeof meta>;

/* Alphabetical on purpose: with the query "telegram" the cards called Telegram
   sit in the middle of this order, which is what the search used to show. */
const relevanceItems: IReqoreCollectionProps['items'] = [
  { label: 'Alerts to Telegram', content: 'Forwards alerts' },
  { label: 'Gmail', content: 'Reads the inbox, posts a digest to telegram' },
  { label: 'Slack', content: 'Ops workspace', searchString: 'telegram-token' },
  { label: 'Telegram', content: 'The bot connection' },
  { label: 'Telegram Support', content: 'Support channel bot' },
  { label: 'Untelegrammed', content: 'A name that only contains the word' },
];

const renderedCardLabels = (canvasElement: HTMLElement) =>
  Array.from(canvasElement.querySelectorAll('.reqore-collection-item')).map(
    (item) =>
      relevanceItems
        .map(({ label }) => label as string)
        .filter((label) => item.textContent?.startsWith(label))
        .sort((a, b) => b.length - a.length)[0]
  );

export const FilterRelevance: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders a collection searched for "telegram" that opted into `filterRanking="relevance"` — the card called Telegram first, then labels starting with it, then labels and contents merely mentioning it, and a card matched only through its `searchString` last.',
      },
    },
  },
  args: {
    items: relevanceItems,
    filterable: true,
    filterRanking: 'relevance',
    sortable: false,
    defaultQuery: 'telegram',
  },
  play: async ({ canvasElement }) => {
    await waitFor(() =>
      expect(renderedCardLabels(canvasElement)).toEqual([
        'Telegram',
        'Telegram Support',
        'Alerts to Telegram',
        'Untelegrammed',
        'Gmail',
        'Slack',
      ])
    );
  },
};

export const FilterArrivingOrder: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders the same searched collection without opting into ranking — the default: the matching cards keep the collection\'s own order.',
      },
    },
  },
  args: { ...FilterRelevance.args, filterRanking: undefined },
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(renderedCardLabels(canvasElement)[0]).toBe('Alerts to Telegram'));
  },
};

export const SearchKeepsEveryTypedCharacter: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders a filterable collection of a hundred items whose search box is focused when it opens. Typing "cat" filters the items on every key and the box keeps every character; "XY" typed after its first letter reads "cXYat", the caret staying where it was put, and the emptied list says what it has nothing for and how to get its items back on one line.',
      },
    },
  },
  args: {
    items: bigCollection,
    filterable: true,
    inputProps: { focusRules: { type: 'auto' } },
  },
  play: async ({ canvasElement }) => {
    const search = await waitFor(() => {
      const el = canvasElement.querySelector<HTMLInputElement>('.reqore-input');
      if (!el) {
        throw new Error('the search box is not rendered');
      }
      return el;
    });
    // the search box auto-focuses when it opens
    await waitFor(() => expect(document.activeElement).toBe(search));

    await userEvent.type(search, 'cat');
    await waitFor(() => expect(search.value).toBe('cat'));

    // typing in the MIDDLE: the caret must stay where the person is typing, not be forced to the end on each
    // re-render. useAutoFocus used to re-apply its "jump to end" selection, so the next character landed at
    // the end (this is what dropped a character while typing "ca"). "XY" inserted at index 1 must read "cXYat".
    search.setSelectionRange(1, 1);
    await userEvent.type(search, 'XY', { skipClick: true });
    await waitFor(() => expect(search.value).toBe('cXYat'));
    // nothing holds "cXYat": the list says so on one line
    await waitFor(() =>
      expect(canvasElement.querySelector('.reqore-collection-empty-for')?.textContent).toBe(
        'Nothing to show for: “cXYat”'
      )
    );
    await expectSearchEmptyOnOneLine(canvasElement, 'reqore-collection');
  },
};

export const Basic: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Collection in its default configuration.',
      },
    },
  },
  args: {
    label: 'Config Items',
    items,
    actions: [
      { label: 'Custom', icon: 'Home7Line', fixed: true },
      { actions: [{ label: 'Test' }] },
      { label: 'Right', icon: 'AiGenerate2', fixed: true, position: 'right' },
    ],
  },
};

export const WithHeight: Story = {
  parameters: {
    // its items are shorter than 600px, so it looks as `Fill` does, which pictures it
    qlip: { skip: true },
    docs: {
      description: {
        story:
          'Renders Collection with a fixed height applied.',
      },
    },
  },
  args: {
    label: 'Collection of items',
    height: '600px',
    items,
    actions: [
      { label: 'Custom action', icon: 'Home7Line', fixed: true },
      { actions: [{ label: 'Test' }] },
    ],
  },
};

export const Stacked: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Collection in a stacked layout.',
      },
    },
  },
  args: {
    label: 'Collection of items',
    stacked: true,
    items,
    actions: [
      { label: 'Custom action', icon: 'Home7Line', fixed: true },
      { actions: [{ label: 'Test' }] },
    ],
  },
};

export const StackedList: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Collection stacked as a list: the items are one block of rows, without gaps, and each row after the first is divided from the one above by the panel hairline. Asserts the divider, which a stacked grid does not draw.',
      },
    },
  },
  play: async ({ canvasElement }) => {
    await waitFor(() => {
      const rows = canvasElement.querySelectorAll<HTMLElement>(
        '.reqore-collection-content > .reqore-collection-item'
      );
      expect(rows.length).toBeGreaterThan(1);
      expect(getComputedStyle(rows[0]).borderTopWidth).toBe('0px');
      expect(getComputedStyle(rows[1]).borderTopWidth).toBe('1px');
    });
  },
  args: {
    label: 'Collection of items',
    stacked: true,
    showAs: 'list',
    items,
  },
};

export const Fill: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Collection filling the available space.',
      },
    },
  },
  args: {
    label: 'Collection of items',
    fill: true,
    items,
    actions: [
      { label: 'Custom action', icon: 'Home7Line', fixed: true },
      { actions: [{ label: 'Test' }] },
    ],
  },
};

export const NoSorting: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Collection with sorting disabled.',
      },
    },
  },
  args: {
    label: 'Collection of items',
    items,
    sortable: false,
    defaultSortBy: null,
  },
};

export const SelectedFirst: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Collection with the selected item pinned to the top.',
      },
    },
  },
  args: {
    label: 'Collection of items',
    items,
    sortable: false,
    showSelectedFirst: true,
  },
};

export const WithoutLayoutActions: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Collection without the layout action controls.',
      },
    },
  },
  args: {
    filterable: false,
    sortable: false,
    label: undefined,
    badge: undefined,
    showLayoutSwitch: false,
    items,
  },
};

export const Zoomable: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Collection with zooming controls enabled.',
      },
    },
  },
  args: {
    label: 'Collection of items',
    items,
    zoomable: true,
  },
};

export const WithDefaultZoom: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Collection with defaultZoom set so the collection mounts at a zoom level above the default.',
      },
    },
  },
  args: {
    label: 'Collection of items',
    items,
    zoomable: true,
    size: 'tiny',
    defaultZoom: 2,
  },
};

export const CustomColumnsData: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Collection with data shaped for a custom column set.',
      },
    },
  },
  args: {
    columns: 2,
    columnsGap: '50px',
    minColumnWidth: '100px',
    maxColumnWidth: '200px',
    items,
    label: '2 columns of max 200px width with 50px gap',
  },
};

export const WithStretchedItems: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Collection with the items stretched to fill the row.',
      },
    },
  },
  args: {
    label: 'Collection with stretched items',
    items: [
      {
        label: 'Stretched hero item',
        content: 'This item stretches across all columns regardless of count.',
        stretch: true,
        intent: 'info',
      },
      { label: 'Normal item', content: 'Regular item.' },
      { label: 'Normal item', content: 'Regular item.' },
      { label: 'Normal item', content: 'Regular item.' },
      { label: 'Normal item', content: 'Regular item.' },
      {
        label: 'Another stretched item',
        content: 'Also spans the full width, even as the window resizes.',
        stretch: true,
        intent: 'success',
      },
      { label: 'Normal item', content: 'Regular item.' },
      { label: 'Normal item', content: 'Regular item.' },
    ],
  },
};

export const CustomPropsAndTexts: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Collection with custom props and text overrides.',
      },
    },
  },
  args: {
    label: 'Collection of items',
    items,
    inputProps: {
      effect: {
        gradient: { colors: 'warning' },
      },
      minimal: true,
    },
    inputPlaceholder: (items) => `Search in ${items.length} crazy items`,
    sortButtonTooltip: (sort) => `Seradit ${sort === 'asc' ? 'vzestupne' : 'sestupne'}`,
    displayButtonTooltip: (display) => `Zobrazit ${display === 'list' ? 'v liste' : 'v mriezke'}`,
  },
};

export const ChildrenBeforeAndAfter: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Collection with children slotted before and after the main content.',
      },
    },
  },
  args: {
    label: 'Collection of items',
    padded: false,
    items,
    contentRenderer: (children) => (
      <>
        <ReqoreControlGroup horizontalAlign='center' fluid>
          <ReqoreButton fluid> I could be a filter of some kind</ReqoreButton>
        </ReqoreControlGroup>
        <ReqoreVerticalSpacer height={PADDING_FROM_SIZE.normal} />
        {children}
        <ReqoreVerticalSpacer height={PADDING_FROM_SIZE.normal} />
        <ReqoreControlGroup horizontalAlign='center' fluid>
          <ReqoreControlGroup fluid={false} fixed>
            <ReqoreButton fixed textAlign='center'>
              1
            </ReqoreButton>
            <ReqoreButton fixed textAlign='center'>
              2
            </ReqoreButton>
            <ReqoreButton fixed textAlign='center'>
              3
            </ReqoreButton>
            <ReqoreButton fixed textAlign='center'>
              4
            </ReqoreButton>
          </ReqoreControlGroup>
        </ReqoreControlGroup>
      </>
    ),
  },
};

export const FilteringSearchingPaging: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Collection with filtering, searching, and paging all wired in.',
      },
    },
  },
  args: {
    inputProps: {
      fluid: true,
      focusRules: {
        type: 'keypress',
        shortcut: 'letters',
        clearOnFocus: true,
      },
    },
    displayButtonProps: {
      fixed: false,
    },
    sortButtonProps: {
      fixed: false,
    },
    paging: 'buttons',
    size: 'big',
    padded: false,
    items: bigCollection,
  } as IReqoreCollectionProps,
};

export const CustomFilteringSearchingPaging: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Collection with custom filter, search, and paging controls wired in.',
      },
    },
  },
  args: {
    inputProps: {
      fluid: true,
      focusRules: {
        type: 'auto',
        clearOnFocus: true,
      },
    },
    paging: {
      itemsPerPage: 55,
      scrollToTopOnPageChange: true,
    },
    inputInTitle: false,
    responsiveTitle: true,
    size: 'small',
    padded: false,
    fill: true,
    items: [
      ...bigCollection,
      ...bigCollection,
      ...bigCollection,
      ...bigCollection,
      ...bigCollection,
    ],
  } as IReqoreCollectionProps,
};

export const DefaultFilter: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Collection with a default filter applied.',
      },
    },
  },
  args: {
    inputProps: {
      fluid: true,
    },
    defaultQuery: 'Med',
    paging: {
      itemsPerPage: 55,
      scrollToTopOnPageChange: true,
    },
    inputInTitle: false,
    responsiveTitle: true,
    size: 'small',
    padded: false,
    fill: true,
    items: [
      ...bigCollection,
      ...bigCollection,
      ...bigCollection,
      ...bigCollection,
      ...bigCollection,
    ],
  } as IReqoreCollectionProps,
};

export const CustomSortKeysWithDefaultSort: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Collection with custom sort keys and a default sort applied.',
      },
    },
  },
  args: {
    label: 'Posts',
    items: items.map((item) => ({
      ...item,
      badge: [item.metadata.id, item.metadata.category],
    })),
    defaultSort: 'desc',
    defaultSortBy: 'id',
    sortKeys: {
      id: 'ID',
      category: 'Category',
    },
  },
  play: async ({ canvasElement }) => {
    await sleep(500);

    await fireEvent.click(canvasElement.querySelector('.reqore-collection-sort'));

    await waitFor(
      async () => {
        await expect(document.querySelectorAll('.reqore-popover-content')).toHaveLength(1);
      },
      {
        timeout: 5000,
      }
    );
  },
};

export const Skeleton: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Collection in its skeleton loading state.',
      },
    },
  },
  args: {
    skeleton: true,
  },
};

export const WithGroups: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Collection split into groups.',
      },
    },
  },
  args: {
    items: [
      {
        label: 'This item is not flat',
        tooltip: 'This is a test item',
        content:
          'Hello I am a test item content and I am very long so I will wrap to the next line and I will be very long',
        flat: false,
        tags: [
          {
            label: 23,
            asBadge: true,
          },
          {
            label: 2022,
            labelKey: 'Year',
            asBadge: true,
            onRemoveClick: noop,
          },
        ],
        expandable: true,
        metadata: {
          id: 23,
          category: 'Article',
        },
      },
      {
        label: 'Test with tooltip',
        tooltip: 'This is a test item',
        labelSize: 2,
        contentSize: 'huge',
        selected: true,
        icon: 'Hashtag',
        content:
          'Hello I am a test item content and I am very long so I will wrap to the next line and I will be very long',
        tags: [
          {
            label: 'local',
            labelKey: 'level',
            intent: 'info',
            icon: 'Hashtag',
          },
          {
            label: 'string',
            labelKey: 'type',
            intent: 'warning',
            icon: 'CodeLine',
          },
        ],
        metadata: {
          id: 24,
          category: 'Post',
        },
      },
      {
        icon: 'TextWrap',
        label: 'Small item that is not minimal',
        tooltip: 'This is a test item',
        size: 'small',
        content:
          'Hello I am a test item content and I am very long so I will wrap to the next line and I will be very long',
        minimal: false,
        badge: 0,
        searchString: 'secret',
        metadata: {
          id: 1,
          category: 'None',
        },
      },
      {
        icon: 'ZcoolLine',
        label: 'Item without fade',
        content:
          'Hello I am a test item content and I am very long so I will wrap to the next line and I will be very long Hello I am a test item content and I am very long so will wrap to the next line and I will be very long. Hello I am a test item content and I am very long so I will wrap to the next line and I will be very long. Hello I am a test item content and I am very long so I will wrap to the next line and I will be very long. Hello I am a test item content and I am very long so I will wrap to the next line and I will be very long. Hello I am a test item content and I am very long so I will wrap to the next line and I will be very long. Hello I am a test item content and I am very long so I will wrap to the next line and I will be very long. Hello I am a test item content and I am very long so I will wrap to the next line and I will be very long Hello I am a test item content and I am very long so will wrap to the next line and I will be very long. Hello I am a test item content and I am very long so I will wrap to the next line and I will be very long. Hello I am a test item content and I am very long so I will wrap to the next line and I will be very long. Hello I am a test item content and I am very long so I will wrap to the next line and I will be very long. Hello I am a test item content and I am very long so I will wrap to the next line and I will be very long. Hello I am a test item content and I am very long so I will wrap to the next line and I will be very long',
        showContentFade: false,
        metadata: {
          id: 13,
          category: 'Article',
        },
      },
      ...collectionWithGroups,
    ],
  },
};

export const WithConfiguredGroups: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Collection with configured group definitions.',
      },
    },
  },
  args: {
    label: 'Integrations',
    items: [
      {
        label: 'Send Email',
        groups: ['Communication'],
        content: 'Send an email through SMTP',
      },
      {
        label: 'Send Slack Message',
        groups: ['Communication'],
        content: 'Post a message to a Slack channel',
      },
      {
        label: 'Run Query',
        groups: ['Database'],
        content: 'Execute a SQL query',
      },
      {
        label: 'Insert Row',
        groups: ['Database'],
        content: 'Insert a new row into a table',
      },
      {
        label: 'Standalone Item',
        content: 'No group assigned',
      },
    ],
    groups: {
      Communication: {
        label: 'Communication channels',
        description: 'Email, chat and notification integrations',
        icon: 'ChatSmile2Line',
      },
      Database: {
        label: 'Databases',
        description: 'Read and write to data stores',
        icon: 'Database2Line',
        intent: 'success',
        collapsible: true,
        isCollapsed: true,
      },
    },
  } as IReqoreCollectionProps,
};

export const GroupLabelEffect: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'A grouped collection with one `groupLabelEffect` for every heading (sentence case, no letter-spacing, full opacity), with no group listed by name in `groups`.',
      },
    },
  },
  args: {
    label: 'Integrations',
    items: [
      { label: 'Send Email', groups: ['Communication'], content: 'Send an email through SMTP' },
      { label: 'Run Query', groups: ['Database'], content: 'Execute a SQL query' },
    ],
    groupLabelEffect: { uppercase: false, spaced: 0, opacity: 1 },
  } as IReqoreCollectionProps,
  play: async () => {
    await waitFor(() =>
      expect(document.querySelectorAll('.reqore-collection-group').length).toBe(2)
    );
    document.querySelectorAll('.reqore-collection-group').forEach((group) => {
      const heading = group.querySelector('h1, h2, h3, h4, h5, h6, .reqore-heading') as Element;
      expect(getComputedStyle(heading).textTransform).not.toBe('uppercase');
    });
  },
};

export const SortByRelevanceAcrossGroups: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Collection with results sorted by relevance across groups.',
      },
    },
  },
  args: {
    label: 'Search Results (sorted by relevance, not group)',
    sortByGroupFirst: false,
    defaultSortBy: 'relevance',
    defaultSort: 'asc',
    sortKeys: {
      relevance: 'Relevance',
    },
    items: [
      {
        label: 'Zendesk: Create Ticket',
        groups: ['Zendesk'],
        badge: 'Exact',
        intent: 'success',
        content: 'Creates a new support ticket in Zendesk',
        metadata: { relevance: 0 },
      },
      {
        label: 'AWS: Launch Instance',
        groups: ['AWS'],
        badge: 'Partial',
        content: 'Launch a new EC2 instance in AWS',
        metadata: { relevance: 1 },
      },
      {
        label: 'AWS: S3 Upload',
        groups: ['AWS'],
        badge: 'Exact',
        intent: 'success',
        content: 'Upload a file to an S3 bucket',
        metadata: { relevance: 0 },
      },
      {
        label: 'Slack: Send Message',
        groups: ['Slack'],
        badge: 'Weak',
        intent: 'warning',
        content: 'Send a message to a Slack channel',
        metadata: { relevance: 2 },
      },
      {
        label: 'Slack: Create Channel',
        groups: ['Slack'],
        badge: 'Partial',
        content: 'Create a new Slack channel',
        metadata: { relevance: 1 },
      },
      {
        label: 'Zendesk: Update Ticket',
        groups: ['Zendesk'],
        badge: 'Weak',
        intent: 'warning',
        content: 'Update an existing support ticket',
        metadata: { relevance: 2 },
      },
      {
        label: 'Discord: Post Announcement',
        groups: ['Discord'],
        badge: 'Exact',
        intent: 'success',
        content: 'Post an announcement to a Discord channel',
        metadata: { relevance: 0 },
      },
      {
        label: 'Discord: Ban User',
        groups: ['Discord'],
        badge: 'Weak',
        intent: 'warning',
        content: 'Ban a user from the Discord server',
        metadata: { relevance: 2 },
      },
    ],
  },
};

export const ItemIsInMultipleGroups: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Collection with an item that appears in multiple groups.',
      },
    },
  },
  args: {
    items: [
      {
        label: 'This item is not flat',
        tooltip: 'This is a test item',
        content:
          'Hello I am a test item content and I am very long so I will wrap to the next line and I will be very long',
        flat: false,
        tags: [
          {
            label: 23,
            asBadge: true,
          },
          {
            label: 2022,
            labelKey: 'Year',
            asBadge: true,
            onRemoveClick: noop,
          },
        ],
        expandable: true,
        metadata: {
          id: 23,
          category: 'Article',
        },
        groups: ['Group A'],
      },
      {
        label: 'Test with tooltip',
        tooltip: 'This is a test item',
        labelSize: 2,
        contentSize: 'huge',
        selected: true,
        icon: 'Hashtag',
        groups: ['Group A', 'Group B'],
        content:
          'Hello I am a test item content and I am very long so I will wrap to the next line and I will be very long',
        tags: [
          {
            label: 'local',
            labelKey: 'level',
            intent: 'info',
            icon: 'Hashtag',
          },
          {
            label: 'string',
            labelKey: 'type',
            intent: 'warning',
            icon: 'CodeLine',
          },
        ],
        metadata: {
          id: 24,
          category: 'Post',
        },
      },
      {
        icon: 'TextWrap',
        label: 'Small item that is not minimal',
        tooltip: 'This is a test item',
        size: 'small',
        content:
          'Hello I am a test item content and I am very long so I will wrap to the next line and I will be very long',
        minimal: false,
        badge: 0,
        searchString: 'secret',
        metadata: {
          id: 1,
          category: 'None',
        },
        groups: ['Group B'],
      },
      {
        icon: 'ZcoolLine',
        label: 'Item without fade',
        content:
          'Hello I am a test item content and I am very long so I will wrap to the next line and I will be very long Hello I am a test item content and I am very long so will wrap to the next line and I will be very long. Hello I am a test item content and I am very long so I will wrap to the next line and I will be very long. Hello I am a test item content and I am very long so I will wrap to the next line and I will be very long. Hello I am a test item content and I am very long so I will wrap to the next line and I will be very long. Hello I am a test item content and I am very long so I will wrap to the next line and I will be very long. Hello I am a test item content and I am very long so I will wrap to the next line and I will be very long. Hello I am a test item content and I am very long so I will wrap to the next line and I will be very long Hello I am a test item content and I am very long so will wrap to the next line and I will be very long. Hello I am a test item content and I am very long so I will wrap to the next line and I will be very long. Hello I am a test item content and I am very long so I will wrap to the next line and I will be very long. Hello I am a test item content and I am very long so I will wrap to the next line and I will be very long. Hello I am a test item content and I am very long so I will wrap to the next line and I will be very long. Hello I am a test item content and I am very long so I will wrap to the next line and I will be very long',
        showContentFade: false,
        metadata: {
          id: 13,
          category: 'Article',
        },
      },
    ],
  },
};

/** Saved favorites as a picker's dialog lists them: a name, the path it picks, Apply and Remove. */
const FAVORITE_ITEMS: IReqoreCollectionProps['items'] = [
  { label: 'Orders table', content: 'datasource · storedb · sale_log' },
  { label: 'Inventory', content: 'datasource · storedb · inventory' },
  { label: 'Billing events', content: 'datasource · storedb · billing_events' },
].map((item) => ({
  ...item,
  flat: false,
  className: 'favorite',
  actions: [
    { icon: 'CheckLine', label: 'Apply', className: 'favorite-apply' },
    { icon: 'DeleteBinLine', tooltip: 'Remove' },
  ],
}));

/** The favorites, as a picker's dialog shows them: filterable, sortable, paged with buttons. */
const Favorites = () => (
  <ReqoreCollection filterable sortable paging='buttons' items={FAVORITE_ITEMS} />
);

/** Every favorite, and every control, is inside `container`, side to side. */
const expectFavoritesInside = async (container: HTMLElement) => {
  await waitFor(() =>
    expect(container.querySelectorAll('.favorite')).toHaveLength(FAVORITE_ITEMS.length)
  );
  await expectControlsInside(container);
  await waitFor(() => {
    const inside = container.getBoundingClientRect();
    for (const item of Array.from(container.querySelectorAll<HTMLElement>('.favorite'))) {
      const box = item.getBoundingClientRect();
      expect(box.left, item.textContent ?? '').toBeGreaterThanOrEqual(inside.left - 0.5);
      expect(box.right, item.textContent ?? '').toBeLessThanOrEqual(inside.right + 0.5);
    }
  });
};

export const NarrowContainerKeepsItsItemsInside: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders saved favorites (filterable, sortable, paged) in a 342px box: each card, with its Apply and Remove, is inside the box. A column is never wider than the collection: its width at the zoom (400px at 100%) is the narrowest a card is where there is room for it, not a width it keeps where there is less.',
      },
    },
  },
  render: () => (
    <StoryRowBox className='favorites-box' width={342} caption='A 342px box'>
      <Favorites />
    </StoryRowBox>
  ),
  play: async ({ canvasElement }) => {
    await expectFavoritesInside(
      canvasElement.querySelector<HTMLElement>('.favorites-box .story-row-box-frame')!
    );
  },
};

export const NarrowContainerKeepsItsItemsInsideOnAPhone: Story = {
  tags: ['touch'],
  globals: PHONE_STORY.globals,
  parameters: {
    ...PHONE_STORY.parameters,
    docs: {
      description: {
        story:
          'The saved favorites in a dialog on a phone (390px): each card, with its Apply and Remove, is inside the dialog.',
      },
    },
  },
  render: () => (
    <ReqoreModal isOpen label='Data provider favorites' className='favorites-dialog'>
      <Favorites />
    </ReqoreModal>
  ),
  play: async () => {
    const content = await waitFor(() => {
      const element = document.querySelector<HTMLElement>(
        '.favorites-dialog .reqore-collection-content'
      );
      expect(element).toBeTruthy();
      return element!;
    });
    await expectFavoritesInside(content);
  },
};

export const ThemedPanelSurface: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders a collection on the default and on the themed surface: with `theme.panel` set each item sits on the panel surface.',
      },
    },
  },
  render: () => (
    <ThemedSurfaceComparison>
      <ReqoreCollection
        label='Connections'
        items={[
          { label: 'Gmail', content: 'Reads the inbox' },
          { label: 'Slack', content: 'Ops workspace' },
          { label: 'Telegram', content: 'The bot connection' },
        ]}
      />
    </ThemedSurfaceComparison>
  ),
};

/** A template's comments, listed as cards: each card's Delete is a red bin on a quiet button. */
const COMMENT_CARDS: IReqoreCollectionProps['items'] = [
  {
    label: 'Lena Novak',
    className: 'comment-lone-delete',
    content: 'Works for our three warehouses after one change to the retry.',
    wrapActionsBelowTitle: true,
    actions: [
      {
        icon: 'DeleteBinLine',
        tooltip: 'Delete comment',
        'aria-label': 'Delete comment',
        flat: true,
        transparent: true,
        iconColor: 'danger',
        destructive: true,
        className: 'comment-delete',
      },
    ],
  },
  {
    label: 'Ivo Marek',
    className: 'comment-more-menu',
    content: 'The 6:00 run overlaps the stock count on Mondays.',
    wrapActionsBelowTitle: true,
    actions: [
      {
        icon: 'MoreLine',
        tooltip: 'More',
        'aria-label': 'More',
        className: 'comment-more',
        actions: [
          { label: 'Pin', icon: 'Pushpin2Line' },
          { label: 'Delete comment', icon: 'DeleteBinLine', destructive: true },
        ],
      },
    ],
  },
];

export const ACardsDestructiveActionOnAPhone: Story = {
  tags: ['touch'],
  globals: PHONE_STORY.globals,
  parameters: {
    ...PHONE_STORY.parameters,
    docs: {
      description: {
        story:
          "A template's comments on a phone (390 px), listed as cards. The first card's only action deletes the comment: a red bin marked `destructive`. Its cards put their actions under the title where the two do not fit (`wrapActionsBelowTitle`), but a lone destructive one stays at the end of the title's line, its bin alone. The second card's \"⋯\" opens Pin and Delete comment: Delete comment is drawn in danger there, where the red bin is not drawn. The marker never reaches the DOM.",
      },
    },
  },
  render: () => (
    <div style={{ padding: '0 16px' }}>
      <ReqoreCollection label='Comments' items={COMMENT_CARDS} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const card = await waitFor(() => {
      const element = canvasElement.querySelector<HTMLElement>('.comment-lone-delete');
      expect(element).toBeTruthy();
      return element!;
    });
    const header = card.querySelector<HTMLElement>('.reqore-panel-title-header')!;
    const bin = card.querySelector<HTMLElement>('.reqore-button.comment-delete')!;
    // on the title's line, at its end, its bin alone
    expect(card.querySelector('.reqore-panel-title-actions')).toBeNull();
    expect(bin.getBoundingClientRect().top).toBeLessThan(header.getBoundingClientRect().bottom);
    expect(bin.getBoundingClientRect().left).toBeGreaterThanOrEqual(
      header.getBoundingClientRect().right - 1
    );
    expect(bin.getBoundingClientRect().width).toBeLessThan(card.getBoundingClientRect().width / 3);
    expect(bin.getAttribute('aria-label')).toBe('Delete comment');
    expect(bin.hasAttribute('destructive')).toBe(false);

    await userEvent.click(canvasElement.querySelector<HTMLElement>('.reqore-button.comment-more')!);
    const [pin, remove] = await waitFor(() => {
      const items = openMenuItems();
      expect(items).toHaveLength(2);
      return items;
    });
    expect(remove.textContent?.trim()).toBe('Delete comment');
    expectDrawnRed(remove);
    expectNotDrawnRed(pin);
    expect(remove.hasAttribute('destructive')).toBe(false);
  },
};

/** An app catalogue's apps by business category, and the ones in none under "Other applications". */
const CATALOGUE_APPS: IReqoreCollectionProps['items'] = [
  { label: 'Saved: Payroll export', content: 'Your saved favorite' },
  { label: 'Payroll', content: 'Pays the monthly salaries', groups: ['Finance'] },
  { label: 'Invoices', content: 'Sends and tracks invoices', groups: ['Finance'] },
  { label: 'Label printer', content: 'Prints labels from a file', groups: ['Other applications'] },
  { label: 'Shipments', content: 'Books carriers for orders', groups: ['Logistics'] },
  { label: 'Stock levels', content: 'Counts what is in each warehouse', groups: ['Warehouse'] },
];

const CATALOGUE_GROUPS: IReqoreCollectionProps['groups'] = {
  // after every business category, in either sort
  'Other applications': { order: 1 },
};

/** The group headings drawn in `root`, in order. */
const groupHeadings = (root: HTMLElement) =>
  Array.from(root.querySelectorAll<HTMLElement>('.reqore-collection-group')).map(
    (group) => group.querySelector('.reqore-panel-title-label-row')?.textContent?.trim()
  );

export const AGroupPlacedLastStaysLast: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'An app catalogue in two sorts, A to Z and Z to A. Its apps are grouped by business category, and those in none are under "Other applications", placed after them (`groups[\'Other applications\'].order: 1`). In both sorts the categories turn and "Other applications" stays last; the saved favorite, in no group, stays first. Sorted by name, "Other applications" landed between Logistics and Warehouse.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical gapSize='big' fluid>
      <div className='catalogue-asc' style={{ width: 640 }}>
        <ReqoreCollection
          label='A to Z'
          items={CATALOGUE_APPS}
          groups={CATALOGUE_GROUPS}
          defaultSort='asc'
          columns={2}
        />
      </div>
      <div className='catalogue-desc' style={{ width: 640 }}>
        <ReqoreCollection
          label='Z to A'
          items={CATALOGUE_APPS}
          groups={CATALOGUE_GROUPS}
          defaultSort='desc'
          columns={2}
        />
      </div>
    </ReqoreControlGroup>
  ),
  play: async ({ canvasElement }) => {
    const asc = canvasElement.querySelector<HTMLElement>('.catalogue-asc')!;
    const desc = canvasElement.querySelector<HTMLElement>('.catalogue-desc')!;
    await waitFor(() =>
      expect(groupHeadings(asc)).toEqual(['Finance', 'Logistics', 'Warehouse', 'Other applications'])
    );
    expect(groupHeadings(desc)).toEqual(['Warehouse', 'Logistics', 'Finance', 'Other applications']);
    // the favorite in no group leads, before the first heading
    for (const root of [asc, desc]) {
      const favorite = Array.from(root.querySelectorAll<HTMLElement>('.reqore-collection-item')).find(
        (item) => item.textContent?.includes('Saved: Payroll export')
      )!;
      const firstGroup = root.querySelector<HTMLElement>('.reqore-collection-group')!;
      expect(favorite.getBoundingClientRect().top).toBeLessThan(firstGroup.getBoundingClientRect().top);
    }
  },
};

/** The collection's header: its bar, its title and its search box. */
const searchHeader = (root: HTMLElement) => {
  const bar = root.querySelector<HTMLElement>('.reqore-collection > .reqore-panel-title')!;
  const search = bar.querySelector<HTMLElement>('.reqore-input')!;
  const title = bar.querySelector<HTMLElement>('.reqore-panel-title-header')!;

  return { bar, search, title };
};

/**
 * The search takes the room the title leaves it: an input is worth exactly as much as it is given, so under the
 * actions' default (they go under a title they do not fit beside) it still fills the bar where there is room,
 * and the line under the title where they go there.
 */
const expectSearchFillsTheRoom = async (root: HTMLElement) => {
  await waitFor(() => expect(searchHeader(root).search).toBeTruthy());
  await waitFor(() => {
    const { bar, search, title } = searchHeader(root);
    const barBox = bar.getBoundingClientRect();
    const searchBox = search.getBoundingClientRect();
    const titleBox = title.getBoundingClientRect();
    const besideTitle = searchBox.top < titleBox.bottom - 1;
    // what is left of the search's line once the title (if beside it) and the other controls have theirs
    const others = Array.from(
      bar.querySelectorAll<HTMLElement>('.reqore-panel-title-actions .reqore-button')
    ).reduce((sum, button) => sum + button.getBoundingClientRect().width, 0);
    const room = barBox.width - (besideTitle ? titleBox.width : 0) - others;

    // it fills its room, less the gaps between it and the other controls
    expect(searchBox.width).toBeGreaterThan(room - 24);
    // beside the title, its share of the bar, as before the default: not its placeholder's width
    if (besideTitle) {
      expect(searchBox.width).toBeGreaterThan(barBox.width * 0.4);
    }
  });
};

export const ItsSearchFillsTheBar: Story = {
  parameters: {
    // interaction-only: the play is the guard; `A Search Beside A Title Stays There On A Desktop` pictures this bar
    qlip: { skip: true },
    docs: {
      description: {
        story:
          'A sortable, searchable collection in a 1440px page. The search box takes the room the title "Collection of items" and the sort control leave it, as it did before the actions went under a title they do not fit beside by default.',
      },
    },
  },
  args: { label: 'Collection of items', items, filterable: true, sortable: true },
  render: (args) => (
    <div style={{ width: 1440 }} className='search-fills'>
      <ReqoreCollection {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expectSearchFillsTheRoom(canvasElement.querySelector('.search-fills') as HTMLElement);
  },
};

export const ItsSearchFillsItsLineOnAPhone: Story = {
  globals: PHONE_STORY.globals,
  parameters: {
    ...PHONE_STORY.parameters,
    docs: {
      description: {
        story:
          'The same collection on a phone (390 px): the title has its line, and the search box fills the line under it beside the sort control.',
      },
    },
  },
  args: { label: 'Collection of items', items, filterable: true, sortable: true },
  render: (args) => (
    <div className='search-fills'>
      <ReqoreCollection {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expectSearchFillsTheRoom(canvasElement.querySelector('.search-fills') as HTMLElement);
  },
};

/* ------------------------------------------------------------------------------------------------
 * an empty collection says so, and asks for another search only when a search emptied it
 * ---------------------------------------------------------------------------------------------- */

/** What the empty collection in `box` says. */
const emptyMessageIn = (box: HTMLElement) => {
  const message = box.querySelector<HTMLElement>('.reqore-collection-empty');

  return message?.textContent?.trim();
};

export const AnEmptyListSaysSo: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'A searchable collection with no items, in a 1440px and a 390px box, nobody having searched it: it says "Nothing here yet." and nothing about a search. Its sentence used to be "Nothing to show. Try another search, or fewer filters." whether or not anyone had searched, so many lists in an app with no message of their own asked the reader to change a search they never typed (a list of variables, for one). The third box gives the collection its own `emptyMessage`, which it still says.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical gapSize='big'>
      {[1440, 390].map((width) => (
        <div key={width} className={`empty-${width}`} style={{ width }}>
          <ReqoreCollection label='Variables' items={[]} filterable sortable />
        </div>
      ))}
      <div className='empty-own' style={{ width: 390 }}>
        <ReqoreCollection label='Variables' items={[]} filterable emptyMessage='No variables' />
      </div>
    </ReqoreControlGroup>
  ),
  play: async ({ canvasElement }) => {
    for (const width of [1440, 390]) {
      const box = canvasElement.querySelector<HTMLElement>(`.empty-${width}`)!;

      await waitFor(() => expect(emptyMessageIn(box), `${width}px`).toBe('Nothing here yet.'));
      expect(box.querySelector('.reqore-collection-empty-searched')).toBeNull();
    }
    const own = canvasElement.querySelector<HTMLElement>('.empty-own')!;

    await waitFor(() => expect(emptyMessageIn(own)).toBe('No variables'));
  },
};

export const ASearchThatHidesEveryItemSaysSo: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'A searchable collection of items in a 1440px and a 390px box, searched for "zzz", which none of them holds: it names the search that hid them in its sentence, "Nothing to show for: “zzz”", and says "Try another search, or fewer filters." after it on the same line, wrapping only where the narrow box runs out of room. Cleared, the items are back; the picture is taken searched.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical gapSize='big'>
      {[1440, 390].map((width) => (
        <div key={width} className={`searched-${width}`} style={{ width }}>
          <ReqoreCollection label='Collection of items' items={items} filterable searchDelay={0} />
        </div>
      ))}
    </ReqoreControlGroup>
  ),
  play: async ({ canvasElement }) => {
    for (const width of [1440, 390]) {
      const box = canvasElement.querySelector<HTMLElement>(`.searched-${width}`)!;
      const search = await waitFor(() => {
        const input = box.querySelector<HTMLInputElement>('input');

        expect(input).toBeTruthy();

        return input!;
      });

      expect(box.querySelector('.reqore-collection-empty')).toBeNull();
      await userEvent.type(search, 'zzz');
      await waitFor(() =>
        expect(
          box.querySelector('.reqore-collection-empty-for')?.textContent,
          `${width}px`
        ).toBe('Nothing to show for: “zzz”')
      );
      expect(box.querySelector('.reqore-collection-empty-hint')?.textContent).toBe(
        'Try another search, or fewer filters.'
      );
      expect(box.querySelector('.reqore-collection-empty-searched')).toBeTruthy();
      await expectSearchEmptyOnOneLine(box, 'reqore-collection');
      // cleared, the items are back; searched again, so the picture is what the story is about
      await userEvent.clear(search);
      await waitFor(() => expect(box.querySelector('.reqore-collection-empty')).toBeNull());
      await userEvent.type(search, 'zzz');
      await waitFor(() => expect(box.querySelector('.reqore-collection-empty-searched')).toBeTruthy());
    }
  },
};

/* ------------------------------------------------------------------------------------------------
 * a search beside a title keeps the room its placeholder needs
 * ---------------------------------------------------------------------------------------------- */

/** Every character of the search's placeholder fits its box, beside its icon and its clear button. */
const expectPlaceholderWhole = (search: HTMLInputElement) => {
  const style = getComputedStyle(search);
  const context = document.createElement('canvas').getContext('2d')!;

  context.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  const text = context.measureText(search.placeholder).width;
  const room =
    search.clientWidth - (parseFloat(style.paddingLeft) || 0) - (parseFloat(style.paddingRight) || 0);

  expect(text, `"${search.placeholder}" in ${Math.round(room)}px`).toBeLessThanOrEqual(room + 1);
  expect(search.getBoundingClientRect().width).toBeGreaterThanOrEqual(159);
};

/** A collection titled `label`, its search and sort beside or under the title. */
const TitledCollection = ({ id, label, width }: { id: string; label: string; width: number }) => (
  <div data-titled={id} style={{ width, maxWidth: '100%' }}>
    <ReqoreCollection label={label} items={items} filterable sortable />
  </div>
);

const titledParts = (canvasElement: HTMLElement, id: string) => {
  const root = canvasElement.querySelector<HTMLElement>(`[data-titled="${id}"]`)!;
  const { bar, title } = searchHeader(root);

  return { root, bar, title, search: bar.querySelector<HTMLInputElement>('input.reqore-input')! };
};

export const ASearchBesideATitleKeepsTheRoomItsPlaceholderNeedsOnAPhone: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Two searchable, sortable collections in 390px boxes, a phone\'s width: one titled "Variables", one "Collection of items". Beside "Variables", half the bar left the search about 107px and cut its placeholder to "Sear". A search beside a title now keeps at least the width its placeholder needs (160px at the least): "Variables" leaves it that much, so it stays on the title\'s line with its placeholder whole. "Collection of items" leaves less, so the search goes to the line under the title and fills it.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical gapSize='big'>
      <TitledCollection id='short' label='Variables' width={390} />
      <TitledCollection id='long' label='Collection of items' width={390} />
    </ReqoreControlGroup>
  ),
  play: async ({ canvasElement }) => {
    for (const id of ['short', 'long']) {
      await waitFor(() => {
        const { bar, title, search } = titledParts(canvasElement, id);
        const searchBox = search.getBoundingClientRect();
        const under = searchBox.top >= title.getBoundingClientRect().bottom - 1;

        expect(search, id).toBeTruthy();
        // beside the title or under it, never too narrow for its placeholder
        expectPlaceholderWhole(search);
        if (under) {
          // under the title it fills the line beside the other controls
          expect(searchBox.width, id).toBeGreaterThan(bar.getBoundingClientRect().width * 0.5);
        }
        if (id === 'long') {
          expect(under, 'the long title leaves it too little: it goes under').toBe(true);
        }
      });
    }
  },
};

export const ASearchBesideATitleStaysThereOnADesktop: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'The same two collections in 1440px boxes: the search stays on the title\'s line, at half the bar, its placeholder whole. The width a search keeps beside a title moves nothing where there is room.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical gapSize='big'>
      <TitledCollection id='short' label='Variables' width={1440} />
      <TitledCollection id='long' label='Collection of items' width={1440} />
    </ReqoreControlGroup>
  ),
  play: async ({ canvasElement }) => {
    for (const id of ['short', 'long']) {
      await waitFor(() => {
        const { bar, title, search } = titledParts(canvasElement, id);
        const searchBox = search.getBoundingClientRect();

        expect(search, id).toBeTruthy();
        expect(searchBox.top, id).toBeLessThan(title.getBoundingClientRect().bottom - 1);
        expect(searchBox.width, id).toBeGreaterThan(bar.getBoundingClientRect().width * 0.4);
        expectPlaceholderWhole(search);
      });
    }
  },
};

/* ------------------------------------------------------------------------------------------------
 * a filter the page draws itself (`filtered`)
 * ---------------------------------------------------------------------------------------------- */

export const AListThePageFilteredSaysSo: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'An empty collection and an empty table that a filter of the page\'s own (its toolbar, not their search) has emptied, said with `filtered`: each draws the search icon and says the search sentence, "Nothing to show. Try another search, or fewer filters.", or the page\'s own words where it gives some ("No tickets match these filters"). Without the flag they said "Nothing here yet." beside an inbox icon, as if nothing had been filtered (a support queue filtered to empty, for one).',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical gapSize='big'>
      <div data-filtered='collection' style={{ width: 720 }}>
        <ReqoreCollection label='Tickets' items={[]} filterable filtered />
      </div>
      <div data-filtered='collection-own' style={{ width: 720 }}>
        <ReqoreCollection
          label='Tickets'
          items={[]}
          filterable
          filtered
          emptyMessage='No tickets match these filters'
        />
      </div>
      <div data-filtered='table' style={{ width: 720 }}>
        <ReqoreTable
          label='Queue'
          columns={[{ dataId: 'subject', header: { label: 'Subject' } }]}
          data={[]}
          filtered
          emptyMessage='No tickets match these filters'
        />
      </div>
    </ReqoreControlGroup>
  ),
  play: async ({ canvasElement }) => {
    const message = (id: string) =>
      canvasElement.querySelector<HTMLElement>(
        `[data-filtered="${id}"] .reqore-collection-empty, [data-filtered="${id}"] .reqore-table-empty`
      );

    await waitFor(() => {
      expect(message('collection')?.textContent?.trim()).toBe(
        'Nothing to show. Try another search, or fewer filters.'
      );
      expect(message('collection-own')?.textContent?.trim()).toBe('No tickets match these filters');
      expect(message('table')?.textContent?.trim()).toBe('No tickets match these filters');
    });
    for (const id of ['collection', 'collection-own', 'table']) {
      expect(message(id)!.className, id).toContain('-searched');
    }
  },
};

/** A tile as an app catalogue draws one: a logo larger than its title, and a description or none. */
const logoTile = (label: string, content?: string) => ({
  label,
  content,
  iconImage: '/q-symbol.png',
  size: 'small' as const,
  minimal: true,
  iconProps: { size: 'huge' as const, effect: { opacity: 1 } },
});

export const TitlesCentreOnTheirLogos: Story = {
  parameters: {
    docs: {
      description: {
        story: `Renders three tiles, each with a logo larger than its title: one with a description and two without. Every title is centred on its logo, so a tile with nothing under its title does not leave the name at the logo's top edge.`,
      },
    },
  },
  render: () => (
    <div className='logo-tiles' style={{ width: 760 }}>
      <ReqoreCollection
        sortable={false}
        filterable={false}
        minColumnWidth='220px'
        items={[
          logoTile('Shopify', 'Sync orders between your shop and your ERP.'),
          logoTile('Salesforce'),
          logoTile('SAP'),
        ]}
      />
    </div>
  ),
  play: async () => {
    const tiles = await waitFor(() => {
      const found = [...document.querySelectorAll<HTMLElement>('.logo-tiles .reqore-collection-item')];
      expect(found).toHaveLength(3);
      return found;
    });
    for (const tile of tiles) {
      const logo = tile.querySelector<HTMLElement>('.reqore-panel-title-icon')!.getBoundingClientRect();
      const title = tile.querySelector<HTMLElement>('.reqore-panel-title-label-box')!.getBoundingClientRect();
      await expect(logo.height).toBeGreaterThan(title.height);
      await expect(
        Math.abs(title.top + title.height / 2 - (logo.top + logo.height / 2)),
        tile.textContent ?? ''
      ).toBeLessThanOrEqual(1.5);
    }
  },
};
