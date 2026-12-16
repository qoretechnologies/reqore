import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { StoryFn, StoryObj } from '@storybook/react';
import { useCallback, useEffect, useState } from 'react';
import { _testsClickButton } from '../../../__tests__/utils';
import ReqoreTimeline, {
  IReqoreTimelineItem,
  IReqoreTimelineProps,
} from '../../components/Timeline';
import { sleep } from '../../helpers/utils';
import { ReqoreButton, ReqoreControlGroup, ReqoreP } from '../../index';
import { StoryMeta } from '../utils';
import { StoryRowBox } from '../utils/rowBoxes';

const meta = {
  title: 'Utilities/Timeline',
  component: ReqoreTimeline,
} as StoryMeta<typeof ReqoreTimeline>;

export default meta;
type Story = StoryObj<typeof meta>;

const basicItems: IReqoreTimelineProps['items'] = [
  {
    title: 'Order placed',
    content: 'Your order has been received and is being processed.',
    timestamp: '2024-01-15 09:00',
    icon: 'ShoppingCartLine',
  },
  {
    title: 'Payment confirmed',
    content: 'Payment was successfully processed.',
    timestamp: '2024-01-15 09:05',
    icon: 'BankCardLine',
    intent: 'success',
  },
  {
    title: 'Shipped',
    content: 'Your package has been shipped via express delivery.',
    timestamp: '2024-01-16 14:30',
    icon: 'TruckLine',
    intent: 'info',
  },
  {
    title: 'Delivered',
    content: 'Package has been delivered successfully.',
    timestamp: '2024-01-17 11:00',
    icon: 'CheckboxCircleLine',
    intent: 'success',
  },
];

const Template: StoryFn<IReqoreTimelineProps> = (args) => {
  return <ReqoreTimeline {...args} />;
};

const SizesTemplate: StoryFn<IReqoreTimelineProps> = (args) => {
  return (
    <ReqoreControlGroup vertical gapSize='big'>
      <div>
        <h4 style={{ marginBottom: '8px' }}>Micro</h4>
        <ReqoreTimeline {...args} size='micro' />
      </div>
      <div>
        <h4 style={{ marginBottom: '8px' }}>Tiny</h4>
        <ReqoreTimeline {...args} size='tiny' />
      </div>
      <div>
        <h4 style={{ marginBottom: '8px' }}>Small</h4>
        <ReqoreTimeline {...args} size='small' />
      </div>
      <div>
        <h4 style={{ marginBottom: '8px' }}>Normal</h4>
        <ReqoreTimeline {...args} size='normal' />
      </div>
      <div>
        <h4 style={{ marginBottom: '8px' }}>Big</h4>
        <ReqoreTimeline {...args} size='big' />
      </div>
      <div>
        <h4 style={{ marginBottom: '8px' }}>Huge</h4>
        <ReqoreTimeline {...args} size='huge' />
      </div>
    </ReqoreControlGroup>
  );
};

export const Basic: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Timeline in its default configuration.',
      },
    },
  },
  render: Template,
  args: {
    items: basicItems,
  },
};

export const WithoutIcons: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Timeline without icons.',
      },
    },
  },
  render: Template,
  args: {
    items: [
      {
        title: 'First event',
        content: 'Something happened here.',
        timestamp: 'Jan 1, 2024',
      },
      {
        title: 'Second event',
        content: 'Another thing occurred.',
        timestamp: 'Jan 5, 2024',
      },
      {
        title: 'Third event',
        content: 'The final event in this sequence.',
        timestamp: 'Jan 10, 2024',
      },
    ],
  },
};

export const WithBadges: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Timeline with multiple badges.',
      },
    },
  },
  render: (args) => (
    <ReqoreTimeline
      {...args}
      items={[
        {
          title: 'Task completed',
          content: 'All subtasks have been finished.',
          icon: 'CheckLine',
          intent: 'success',
          badge: 'Done',
        },
        {
          title: 'In progress',
          content: 'Working on the implementation.',
          icon: 'CodeLine',
          intent: 'info',
          badge: [3, { label: 'WIP', intent: 'warning' }],
        },
        {
          title: 'Pending review',
          content: 'Waiting for code review.',
          icon: 'TimeLine',
          badge: { label: 'Review', icon: 'EyeLine' },
        },
        {
          title: 'Multiple badges',
          content: 'This item has several badges.',
          icon: 'StarLine',
          badge: ['v2.0', { label: 'New', intent: 'success' }, 42],
        },
      ]}
    />
  ),
};

export const WithRelativeTime: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Timeline with a relative-time timestamp.',
      },
    },
  },
  render: (args) => (
    <ReqoreTimeline
      {...args}
      items={[
        {
          title: 'Just now',
          content: 'This happened moments ago.',
          icon: 'TimeLine',
          timestamp: Date.now(),
          relativeTime: true,
        },
        {
          title: 'Recent',
          content: 'This happened a while ago.',
          icon: 'HistoryLine',
          timestamp: Date.now() - 1000 * 60 * 30, // 30 minutes ago
          relativeTime: true,
          intent: 'info',
        },
        {
          title: 'Yesterday',
          content: 'This happened yesterday.',
          icon: 'CalendarLine',
          timestamp: Date.now() - 1000 * 60 * 60 * 24, // 1 day ago
          relativeTime: true,
        },
        {
          title: 'Last week',
          content: 'This happened last week.',
          icon: 'CalendarEventLine',
          timestamp: Date.now() - 1000 * 60 * 60 * 24 * 7, // 1 week ago
          relativeTime: true,
          intent: 'warning',
        },
      ]}
    />
  ),
};

export const Collapsible: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Timeline in its collapsible variant.',
      },
    },
  },
  render: (args) => (
    <ReqoreTimeline
      {...args}
      items={[
        {
          title: 'Expanded by default',
          content:
            'This content is visible by default. Click the arrow to collapse it. This is a longer description to show how the collapse animation works with more content.',
          timestamp: '2024-01-15',
          icon: 'FolderOpenLine',
          collapsible: true,
          intent: 'info',
        },
        {
          title: 'Collapsed by default',
          content: 'This content is hidden by default. Click the arrow to expand it.',
          timestamp: '2024-01-14',
          icon: 'FolderLine',
          collapsible: true,
          isCollapsed: true,
        },
        {
          title: 'Another collapsible item',
          content: 'More hidden content here. Expand to see it!',
          timestamp: '2024-01-13',
          icon: 'ArchiveLine',
          collapsible: true,
          isCollapsed: true,
          intent: 'success',
        },
        {
          title: 'Non-collapsible item',
          content: 'This item cannot be collapsed.',
          timestamp: '2024-01-12',
          icon: 'LockLine',
        },
      ]}
    />
  ),
};

export const WithIntents: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Timeline across a set of intents.',
      },
    },
  },
  render: (args) => (
    <ReqoreTimeline
      {...args}
      items={[
        {
          title: 'Default',
          content: 'This item has no intent.',
          icon: 'InformationLine',
        },
        {
          title: 'Info',
          content: 'This item has info intent.',
          icon: 'InformationLine',
          intent: 'info',
        },
        {
          title: 'Success',
          content: 'This item has success intent.',
          icon: 'CheckLine',
          intent: 'success',
        },
        {
          title: 'Warning',
          content: 'This item has warning intent.',
          icon: 'AlertLine',
          intent: 'warning',
        },
        {
          title: 'Danger',
          content: 'This item has danger intent.',
          icon: 'ErrorWarningLine',
          intent: 'danger',
        },
        {
          title: 'Pending',
          content: 'This item has pending intent.',
          icon: 'TimeLine',
          intent: 'pending',
        },
        {
          title: 'Muted',
          content: 'This item has muted intent.',
          icon: 'SubtractLine',
          intent: 'muted',
        },
      ]}
    />
  ),
};

export const GlobalIntent: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Timeline with an intent applied globally.',
      },
    },
  },
  render: (args) => (
    <ReqoreControlGroup vertical gapSize='big'>
      <div>
        <h4 style={{ marginBottom: '8px' }}>Info Intent</h4>
        <ReqoreTimeline
          {...args}
          intent='info'
          items={[
            { title: 'Step 1', content: 'First step', icon: 'Number1' },
            { title: 'Step 2', content: 'Second step', icon: 'Number2' },
            { title: 'Step 3', content: 'Third step', icon: 'Number3' },
          ]}
        />
      </div>
      <div>
        <h4 style={{ marginBottom: '8px' }}>Success Intent</h4>
        <ReqoreTimeline
          {...args}
          intent='success'
          items={[
            { title: 'Step 1', content: 'First step', icon: 'Number1' },
            { title: 'Step 2', content: 'Second step', icon: 'Number2' },
            { title: 'Step 3', content: 'Third step', icon: 'Number3' },
          ]}
        />
      </div>
    </ReqoreControlGroup>
  ),
};

export const Sizes: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Timeline at every size (tiny through huge) so the size scale is visible side by side.',
      },
    },
  },
  render: SizesTemplate,
  args: {
    items: [
      {
        title: 'Event one',
        content: 'Description of the first event.',
        icon: 'StarLine',
      },
      {
        title: 'Event two',
        content: 'Description of the second event.',
        icon: 'HeartLine',
        intent: 'success',
      },
      {
        title: 'Event three',
        content: 'Description of the third event.',
        icon: 'ThumbUpLine',
        intent: 'info',
      },
    ],
  },
};

export const Interactive: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Timeline in its interactive configuration.',
      },
    },
  },
  render: (args) => {
    const [selected, setSelected] = useState<number | null>(null);

    return (
      <ReqoreControlGroup vertical gapSize='normal'>
        <p>Selected: {selected !== null ? `Item ${selected + 1}` : 'None'}</p>
        <ReqoreTimeline
          {...args}
          items={[
            {
              title: 'Clickable item 1',
              content: 'Click me to select.',
              icon: 'CursorLine',
              onClick: () => setSelected(0),
              intent: selected === 0 ? 'info' : undefined,
            },
            {
              title: 'Clickable item 2',
              content: 'Click me to select.',
              icon: 'CursorLine',
              onClick: () => setSelected(1),
              intent: selected === 1 ? 'info' : undefined,
            },
            {
              title: 'Clickable item 3',
              content: 'Click me to select.',
              icon: 'CursorLine',
              onClick: () => setSelected(2),
              intent: selected === 2 ? 'info' : undefined,
            },
            {
              title: 'Disabled item',
              content: 'This item is disabled.',
              icon: 'ForbidLine',
              onClick: () => setSelected(3),
              disabled: true,
            },
          ]}
        />
      </ReqoreControlGroup>
    );
  },
};

export const WithTooltips: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Timeline with tooltips on the items.',
      },
    },
  },
  render: (args) => (
    <ReqoreTimeline
      {...args}
      items={[
        {
          title: 'Hover me',
          content: 'This item has a simple tooltip.',
          icon: 'QuestionLine',
          tooltip: 'This is a simple tooltip',
        },
        {
          title: 'Rich tooltip',
          content: 'This item has a rich tooltip.',
          icon: 'InformationLine',
          intent: 'info',
          tooltip: {
            content: 'This is a rich tooltip with more options',
            intent: 'info',
          },
        },
      ]}
    />
  ),
};

export const Fluid: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Timeline with fluid set so it fills the available horizontal space.',
      },
    },
  },
  render: (args) => (
    <div style={{ width: '100%', border: '1px dashed gray', padding: '16px' }}>
      <ReqoreTimeline {...args} fluid />
    </div>
  ),
  args: {
    items: basicItems,
  },
};

export const SingleItem: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Timeline with a single item.',
      },
    },
  },
  render: Template,
  args: {
    items: [
      {
        title: 'Only item',
        content: 'This is the only item in the timeline.',
        timestamp: 'Today',
        icon: 'FlagLine',
        intent: 'success',
      },
    ],
  },
};

export const TitleOnly: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Timeline showing only the title.',
      },
    },
  },
  render: Template,
  args: {
    items: [
      { title: 'First milestone', icon: 'FlagLine' },
      { title: 'Second milestone', icon: 'RocketLine' },
      { title: 'Third milestone', icon: 'TrophyLine', intent: 'success' },
    ],
  },
};

const customContentItems: IReqoreTimelineProps['items'] = [
  {
    title: 'String content',
    content: 'This is plain string content rendered in a ReqoreP.',
    icon: 'TextWrap',
  },
  {
    title: 'Custom component content',
    icon: 'CodeLine',
    intent: 'info',
    content: (
      <div>
        <ul style={{ margin: '4px 0', paddingLeft: '20px' }}>
          <li>Custom React elements are rendered directly</li>
          <li>String and number content uses ReqoreP</li>
          <li>Mix both freely across items</li>
        </ul>
      </div>
    ),
  },
  {
    title: 'Mixed usage',
    content: 'You can mix string and component content across items.',
    icon: 'Exchange2Line',
    intent: 'success',
  },
];

export const CustomContent: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Timeline with custom React content passed in.',
      },
    },
  },
  render: (args) => <ReqoreTimeline {...args} items={customContentItems} />,
};

export const DynamicItemCount: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Timeline with a dynamic item count.',
      },
    },
  },
  render: (args) => {
    const fiveItems: IReqoreTimelineProps['items'] = Array.from({ length: 5 }, (_, i) => ({
      title: `Event ${i + 1}`,
      content: `Description for event ${i + 1}.`,
      icon: 'TimeLine' as const,
    }));

    const tenItems: IReqoreTimelineProps['items'] = Array.from({ length: 10 }, (_, i) => ({
      title: `Event ${i + 1}`,
      content: `Description for event ${i + 1}.`,
      icon: 'TimeLine' as const,
      intent: i >= 5 ? ('info' as const) : undefined,
    }));

    const [items, setItems] = useState(fiveItems);

    useEffect(() => {
      const timer = setTimeout(() => setItems(tenItems), 1000);
      return () => clearTimeout(timer);
    }, []);

    return <ReqoreTimeline {...args} items={items} />;
  },
};

const largeCollapsibleItems: IReqoreTimelineProps['items'] = [
  {
    title: 'Tall content (expanded)',
    icon: 'FileTextLine',
    intent: 'info',
    collapsible: true,
    content:
      'This collapsible item has no max-height cap, so arbitrarily tall content will display fully without scrollbars or clipping. '.repeat(
        80
      ),
  },
  {
    title: 'Tall content (collapsed by default)',
    icon: 'FileTextLine',
    collapsible: true,
    isCollapsed: true,
    content: 'Expand to see content. No height limit applied. '.repeat(20),
  },
  {
    title: 'Normal item after collapsible items',
    content: 'Timeline renders correctly after collapsible items.',
    icon: 'CheckLine',
    intent: 'success',
  },
];

export const LargeCollapsibleContent: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Timeline with a large amount of collapsible content.',
      },
    },
  },
  render: Template,
  args: {
    items: largeCollapsibleItems,
  },
};

export const ControlledCollapse: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Timeline with the collapse state fully controlled.',
      },
    },
  },
  render: (args) => {
    const collapsibleItems: IReqoreTimelineProps['items'] = [
      {
        title: 'Request Submitted',
        content: 'User submitted a new feature request via the portal.',
        timestamp: '2024-01-10 09:00',
        icon: 'FileAddLine',
        collapsible: true,
      },
      {
        title: 'Under Review',
        content: 'The request is being evaluated by the product team.',
        timestamp: '2024-01-11 14:00',
        icon: 'SearchEyeLine',
        intent: 'info',
        collapsible: true,
      },
      {
        title: 'Approved',
        content: 'The feature request has been approved for development.',
        timestamp: '2024-01-14 11:30',
        icon: 'CheckDoubleLine',
        intent: 'success',
        collapsible: true,
      },
      {
        title: 'In Progress',
        content: 'Development has started. Expected completion: 2 weeks.',
        timestamp: '2024-01-15 09:00',
        icon: 'Progress1Fill',
        intent: 'pending',
        collapsible: true,
      },
    ];

    const [collapsed, setCollapsed] = useState<Record<number, boolean>>({
      1: true,
      3: true,
    });

    const handleCollapseChange = useCallback((index: number, isCollapsed: boolean) => {
      setCollapsed((prev) => ({ ...prev, [index]: isCollapsed }));
    }, []);

    const expandAll = useCallback(() => {
      setCollapsed(
        collapsibleItems.reduce<Record<number, boolean>>(
          (acc, _, i) => ({ ...acc, [i]: false }),
          {}
        )
      );
    }, []);

    const collapseAll = useCallback(() => {
      setCollapsed(
        collapsibleItems.reduce<Record<number, boolean>>((acc, _, i) => ({ ...acc, [i]: true }), {})
      );
    }, []);

    return (
      <ReqoreControlGroup vertical gapSize='normal'>
        <ReqoreControlGroup>
          <ReqoreButton onClick={expandAll} icon='ArrowDownSLine'>
            Expand all
          </ReqoreButton>
          <ReqoreButton onClick={collapseAll} icon='ArrowUpSLine'>
            Collapse all
          </ReqoreButton>
        </ReqoreControlGroup>
        <ReqoreTimeline
          {...args}
          items={collapsibleItems}
          collapsedState={collapsed}
          onCollapseChange={handleCollapseChange}
        />
      </ReqoreControlGroup>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.queryByText('User submitted a new feature request via the portal.')
    ).toBeVisible();

    await expect(
      canvas.queryByText('The request is being evaluated by the product team.')
    ).not.toBeVisible();

    await _testsClickButton({ label: 'Expand all' });

    await sleep(500); // Wait for animation

    await expect(
      canvas.queryByText('The request is being evaluated by the product team.')
    ).toBeVisible();
  },
};

const horizontalProgressItems: IReqoreTimelineProps['items'] = [
  {
    title: 'Cart',
    timestamp: 'Step 1',
    icon: 'ShoppingCartLine',
    intent: 'success',
  },
  {
    title: 'Address',
    timestamp: 'Step 2',
    icon: 'MapPinLine',
    intent: 'success',
  },
  {
    title: 'Payment',
    timestamp: 'Step 3',
    icon: 'BankCardLine',
    intent: 'info',
  },
  {
    title: 'Confirmation',
    timestamp: 'Step 4',
    icon: 'CheckboxCircleLine',
  },
];

export const Horizontal: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Timeline laid out horizontally.',
      },
    },
  },
  render: (args) => (
    <div style={{ width: '100%', padding: '24px 0' }}>
      <ReqoreTimeline {...args} direction='horizontal' items={horizontalProgressItems} />
    </div>
  ),
};

export const HorizontalWithBadges: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Timeline in a horizontal layout with badges.',
      },
    },
  },
  render: (args) => (
    <div style={{ width: '100%', padding: '24px 0' }}>
      <ReqoreTimeline
        {...args}
        direction='horizontal'
        items={[
          {
            title: 'Created',
            timestamp: '09:00',
            icon: 'AddLine',
            badge: { label: 'New', intent: 'info' },
          },
          {
            title: 'Reviewed',
            timestamp: '11:30',
            icon: 'EyeLine',
            intent: 'info',
            badge: 3,
          },
          {
            title: 'Approved',
            timestamp: '14:00',
            icon: 'CheckLine',
            intent: 'success',
            badge: { label: 'Done' },
          },
          {
            title: 'Shipped',
            timestamp: '16:45',
            icon: 'TruckLine',
            intent: 'pending',
          },
        ]}
      />
    </div>
  ),
};

export const HorizontalSizes: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Timeline at every size laid out horizontally.',
      },
    },
  },
  render: (args) => (
    <ReqoreControlGroup vertical gapSize='big' fluid>
      <div>
        <h4 style={{ marginBottom: '8px' }}>Small</h4>
        <ReqoreTimeline {...args} direction='horizontal' size='small' />
      </div>
      <div>
        <h4 style={{ marginBottom: '8px' }}>Normal</h4>
        <ReqoreTimeline {...args} direction='horizontal' size='normal' />
      </div>
      <div>
        <h4 style={{ marginBottom: '8px' }}>Big</h4>
        <ReqoreTimeline {...args} direction='horizontal' size='big' />
      </div>
      <div>
        <h4 style={{ marginBottom: '8px' }}>Huge</h4>
        <ReqoreTimeline {...args} direction='horizontal' size='huge' />
      </div>
    </ReqoreControlGroup>
  ),
  args: {
    items: horizontalProgressItems,
  },
};

export const HorizontalInteractive: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Timeline laid out horizontally in an interactive configuration.',
      },
    },
  },
  render: (args) => {
    const [step, setStep] = useState(1);

    const items: IReqoreTimelineItem[] = [
      'Cart',
      'Address',
      'Payment',
      'Review',
      'Confirmation',
    ].map((label, i) => ({
      title: label,
      icon: 'CheckLine',
      intent: i < step ? 'success' : i === step ? 'info' : undefined,
      onClick: () => setStep(i),
    }));

    return (
      <ReqoreControlGroup vertical gapSize='normal' fluid>
        <p>Current step: {items[step]?.title}</p>
        <ReqoreTimeline {...args} direction='horizontal' items={items} />
      </ReqoreControlGroup>
    );
  },
};

export const HorizontalIgnoresContentAndCollapse: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Timeline horizontally to prove content and collapse states are handled.',
      },
    },
  },
  render: (args) => (
    <div style={{ width: '100%', padding: '24px 0' }}>
      <ReqoreTimeline
        {...args}
        direction='horizontal'
        items={[
          {
            title: 'First',
            icon: 'Number1',
            // content and collapsible are intentionally ignored in horizontal mode
            content: 'This content should NOT render in horizontal mode.',
            collapsible: true,
            isCollapsed: false,
          },
          {
            title: 'Second',
            icon: 'Number2',
            intent: 'info',
            content: 'Hidden too.',
            collapsible: true,
          },
          {
            title: 'Third',
            icon: 'Number3',
            intent: 'success',
            content: 'And this one.',
          },
        ]}
      />
    </div>
  ),
};

export const WorkflowExample: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Timeline in a workflow-oriented example composition.',
      },
    },
  },
  render: (args) => (
    <ReqoreTimeline
      {...args}
      items={[
        {
          title: 'Request Submitted',
          content: 'User submitted a new feature request.',
          timestamp: Date.now() - 1000 * 60 * 60 * 24 * 10, // 10 days ago
          relativeTime: true,
          icon: 'FileAddLine',
          badge: 'REQ-123',
          collapsible: true,
        },
        {
          title:
            'Under Review because this is a very long title that should wrap but not go under the arrow. Under Review because this is a very long title that should wrap but not go under the arrow. Under Review because this is a very long title that should wrap but not go under the arrow. Under Review because this is a very long title that should wrap but not go under the arrow.',
          timestamp: Date.now() - 1000 * 60 * 60 * 24 * 7, // 7 days ago
          relativeTime: true,
          icon: 'SearchEyeLine',
          intent: 'info',
          badge: [{ label: '2 comments', icon: 'Chat1Line' }],
          collapsible: true,
        },
        {
          title: 'Approved',
          content: 'The feature request has been approved for development.',
          timestamp: Date.now() - 1000 * 60 * 60 * 24 * 3, // 3 days ago
          relativeTime: true,
          icon: 'CheckDoubleLine',
          intent: 'success',
          badge: { label: 'High Priority', intent: 'danger' },
          collapsible: true,
        },
        {
          title: 'In Progress',
          content: 'Development has started. Expected completion: 2 weeks.',
          timestamp: Date.now() - 1000 * 60 * 60 * 24, // 1 day ago
          relativeTime: true,
          icon: 'Progress1Fill',
          iconProps: { animation: 'spin' },
          intent: 'pending',
          badge: ['Sprint 42', { label: '30%', intent: 'info' }],
          collapsible: true,
        },
        {
          title: 'Pending Deployment',
          content: 'Waiting for the next release cycle.',
          icon: 'TimeLine',
          intent: 'warning',
          collapsible: true,
          isCollapsed: true,
        },
      ]}
    />
  ),
};

// A folded run of uneventful items (GitHub-diff style): only the noteworthy
// entries stay visible, the rest collapse behind an "N hidden" marker that
// expands on click. Runs can sit between normal entries as well as at the
// ends, and their connector line is dotted to read as "skipped".
export const CollapsedRange: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Timeline showing a collapsed range.',
      },
    },
  },
  render: (args) => (
    <ReqoreTimeline
      {...args}
      items={[
        {
          title: 'Build #18 · reviewing now',
          timestamp: 'Jul 15',
          icon: 'TimeLine',
          intent: 'info',
        },
        {
          // Expanded to show both states in one view: this run reveals its
          // items + a "Hide" control; the later runs stay folded.
          label: '6 read-only builds',
          defaultExpanded: true,
          collapsedItems: [
            { title: 'Build #17', timestamp: 'Jul 15', icon: 'TimeLine' },
            { title: 'Build #16', timestamp: 'Jul 15', icon: 'TimeLine' },
            { title: 'Build #15', timestamp: 'Jul 15', icon: 'TimeLine' },
            { title: 'Build #14', timestamp: 'Jul 15', icon: 'TimeLine' },
            { title: 'Build #13', timestamp: 'Jul 14', icon: 'TimeLine' },
            { title: 'Build #12', timestamp: 'Jul 14', icon: 'TimeLine' },
          ],
        },
        {
          title: 'Build #11',
          content: 'Rejected — empty render.',
          timestamp: 'Jul 9',
          icon: 'CloseCircleLine',
          intent: 'danger',
          badge: [{ label: '1', icon: 'Chat1Line' }],
          collapsible: true,
        },
        {
          // A run sandwiched between two normal entries (#11 above, #7 below).
          label: '2 read-only builds',
          collapsedItems: [
            { title: 'Build #10', timestamp: 'Jul 9', icon: 'TimeLine' },
            { title: 'Build #1', timestamp: 'Jul 9', icon: 'TimeLine' },
          ],
        },
        {
          title: 'Build #7',
          content: 'Accepted',
          timestamp: 'Jul 8',
          icon: 'CheckLine',
          intent: 'success',
          collapsible: true,
        },
        {
          label: '3 read-only builds',
          collapsedItems: [
            { title: 'Build #6', timestamp: 'Jul 8', icon: 'TimeLine' },
            { title: 'Build #5', timestamp: 'Jul 7', icon: 'TimeLine' },
            { title: 'Build #4', timestamp: 'Jul 7', icon: 'TimeLine' },
          ],
        },
      ]}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // The first run is expanded (defaultExpanded): its items render inline
    // with a "Hide" control.
    await expect(canvas.getByText('Hide')).toBeInTheDocument();
    await expect(canvas.getByText('Build #14')).toBeInTheDocument();
    // The later runs stay folded — labels show, their hidden builds don't.
    await expect(canvas.getByText('2 read-only builds')).toBeInTheDocument();
    await expect(canvas.queryByText('Build #10')).not.toBeInTheDocument();
    // Noteworthy entries stay visible — including a normal entry sandwiched
    // between two collapsed runs.
    await expect(canvas.getByText('Build #11')).toBeInTheDocument();
    await expect(canvas.getByText('Build #7')).toBeInTheDocument();
  },
};

// Icon markers with no title/content/timestamp — a compact "section rail". The
// `spacing` prop is what keeps the connector line visible here; without it every
// row collapses to the marker height and the line vanishes.
const onOverviewClick = fn();
const iconOnlyItems: IReqoreTimelineProps['items'] = [
  { icon: 'FlagLine', tooltip: 'Overview', onClick: onOverviewClick },
  { icon: 'ShoppingCartLine', tooltip: 'Orders', onClick: fn() },
  { icon: 'BankCardLine', tooltip: 'Billing', onClick: fn() },
  { icon: 'TruckLine', tooltip: 'Shipping', onClick: fn() },
  { icon: 'CheckboxCircleLine', tooltip: 'Done', onClick: fn() },
];

export const IconsOnlyVertical: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Timeline with icon-only items laid out vertically.',
      },
    },
  },
  render: Template,
  args: {
    direction: 'vertical',
    size: 'small',
    spacing: 'normal',
    items: iconOnlyItems,
  },
  play: async ({ canvasElement }) => {
    // Every marker renders even though the rows carry no text.
    const markers = canvasElement.querySelectorAll('.reqore-timeline-marker');
    await expect(markers.length).toBe(iconOnlyItems.length);

    // The connector line has real length thanks to `spacing`. Without the prop
    // an icons-only vertical timeline collapses each row to the marker height,
    // so the line is 0px tall — this assertion is the regression guard.
    const line = canvasElement.querySelector('.reqore-timeline-line') as HTMLElement;
    await expect(line).toBeTruthy();
    await expect(line.getBoundingClientRect().height).toBeGreaterThan(0);

    // Icon markers are clickable — the section-switcher use case relies on it.
    const firstItem = canvasElement.querySelector('.reqore-timeline-item') as HTMLElement;
    await userEvent.click(firstItem);
    await expect(onOverviewClick).toHaveBeenCalled();

    // Release focus so the story doesn't end with the item's focus-visible
    // outline lingering as a rectangle over the timeline (Storybook captures
    // the story after `play` runs).
    firstItem.blur();
  },
};

/* ------------------------------------------------------------------------------------------------
 * highlighted / pending
 * ---------------------------------------------------------------------------------------------- */

const runItems: IReqoreTimelineItem[] = [
  {
    title: 'Order received',
    timestamp: '14:02:07',
    icon: 'CheckLine',
    intent: 'success',
  },
  {
    title: 'Stock reserved',
    timestamp: '14:02:08',
    icon: 'CheckLine',
    intent: 'success',
  },
  {
    title: 'Payment capture',
    content: 'Waiting for the payment provider for 19 hours.',
    timestamp: '14:02:11',
    icon: 'PauseLine',
    intent: 'warning',
    highlighted: true,
  },
  {
    title: 'Carrier booked',
    content: 'Booking the shipment with the carrier.',
    timestamp: 'running',
    intent: 'info',
    pending: true,
  },
  {
    title: 'Customer notified',
    icon: 'MailLine',
  },
];

const timelineItems = (canvasElement: HTMLElement) =>
  Array.from(canvasElement.querySelectorAll('.reqore-timeline-item')) as HTMLElement[];

const expectStepStates = async (canvasElement: HTMLElement) => {
  const items = timelineItems(canvasElement);
  const current = items.filter((item) => item.getAttribute('aria-current') === 'step');
  const busy = items.filter((item) => item.getAttribute('aria-busy') === 'true');

  await expect(current.map((item) => item.textContent)).toEqual([
    expect.stringContaining('Payment capture'),
  ]);
  await expect(busy.map((item) => item.textContent)).toEqual([
    expect.stringContaining('Carrier booked'),
  ]);

  // The highlighted marker carries a halo; the others do not.
  const halo = (item: HTMLElement) =>
    getComputedStyle(item.querySelector('.reqore-timeline-marker') as HTMLElement).boxShadow;
  await expect(halo(current[0])).toMatch(/rgba?\(/);
  await expect(halo(items[0])).toBe('none');
  // Its title is bolder than a plain one.
  const weight = (item: HTMLElement) => {
    const title = item.querySelector('.reqore-timeline-title') as HTMLElement;
    return Number(getComputedStyle(title).fontWeight);
  };
  await expect(weight(current[0])).toBeGreaterThan(weight(items[0]));

  // The running step shows the loader in place of its icon.
  await expect(busy[0].querySelectorAll('.reqore-timeline-marker .reqore-icon')).toHaveLength(1);
  await expect(busy[0].querySelector('.reqore-timeline-pending-icon')).toBeTruthy();
};

export const HighlightedAndPending: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders an order run: two done steps, the current step highlighted (a warning halo round its marker and a bolder title), a running step whose marker is a spinning loader, and an upcoming one.',
      },
    },
  },
  args: { items: runItems },
  render: Template,
  play: async ({ canvasElement }) => expectStepStates(canvasElement),
};

export const HighlightedAndPendingHorizontal: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders the same run as a horizontal step row: the current step has a halo and a bolder title, and the running step shows the loader.',
      },
    },
  },
  args: { items: runItems, direction: 'horizontal', responsive: false },
  render: Template,
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('.reqore-timeline-horizontal')).toBeTruthy();
    await expectStepStates(canvasElement);
  },
};

export const HighlightedAndPendingLight: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders the run on a light theme: the warning halo and the info loader read on the light surface.',
      },
    },
  },
  args: { mainTheme: '#f4f4f4' } as Story['args'],
  render: () => <ReqoreTimeline items={runItems} />,
  play: async ({ canvasElement }) => expectStepStates(canvasElement),
};

export const HighlightedAndPendingMobile: Story = {
  parameters: {
    viewport: { defaultViewport: 'mobile1' },
    qlip: { viewport: { width: 380, height: 760 } },
    docs: {
      description: {
        story:
          'Renders the run on a phone-width screen (380px) twice: as a small horizontal step row (`responsive={false}`) whose five steps share the width, and as a small vertical timeline. Both keep the highlighted step and the running one, and fit the screen.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical gapSize='huge' fluid>
      <ReqoreTimeline
        items={runItems.map(({ content: _content, ...item }) => item)}
        direction='horizontal'
        responsive={false}
        size='small'
      />
      <ReqoreTimeline items={runItems} size='small' />
    </ReqoreControlGroup>
  ),
  play: async ({ canvasElement }) => {
    const timelines = Array.from(
      canvasElement.querySelectorAll('.reqore-timeline')
    ) as HTMLElement[];

    const horizontal = timelines.map((timeline) =>
      timeline.classList.contains('reqore-timeline-horizontal')
    );
    await expect(horizontal).toEqual([true, false]);

    for (const timeline of timelines) {
      await expectStepStates(timeline);
      await expect(timeline.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth);
    }

    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth + 1);
  },
};

/* `narrowLayout='under'`: in a box narrower than 480px an item's body goes under its marker and
   title, from just past the line down the marker's middle, and the line still joins the markers.
   The box measured is the timeline's own, so a narrow side panel on a wide screen folds as a phone
   does. */

const numberedSteps: IReqoreTimelineItem[] = [
  {
    title: 'Reconnect the two accounts',
    icon: 'Number1',
    content: (
      <ReqoreControlGroup vertical fluid gapSize='small'>
        <ReqoreP size='small'>
          The bank feed and the payroll export both refused the sign-in, so the import stopped
          before it read anything.
        </ReqoreP>
        <ReqoreControlGroup gapSize='small' wrap>
          <ReqoreButton size='small' icon='LinkM'>
            Reconnect the bank feed
          </ReqoreButton>
          <ReqoreButton size='small' icon='LinkM'>
            Reconnect payroll
          </ReqoreButton>
        </ReqoreControlGroup>
      </ReqoreControlGroup>
    ),
  },
  {
    title: 'Run the import again',
    icon: 'Number2',
    content: 'Available once step 1 is finished.',
  },
];

/** Each item's parts, as the reader sees them: where its marker, its title and its body begin. */
const itemEdges = (timeline: HTMLElement) =>
  Array.from(timeline.querySelectorAll<HTMLElement>('.reqore-timeline-item')).map((item) => ({
    marker: item.querySelector('.reqore-timeline-marker')!.getBoundingClientRect(),
    title: item.querySelector('.reqore-timeline-heading')!.getBoundingClientRect(),
    body: item.querySelector('.reqore-timeline-content')!.getBoundingClientRect(),
    line: item.querySelector<HTMLElement>('.reqore-timeline-line'),
  }));

export const BodyUnderTheMarkerWhenNarrow: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Renders the same two numbered steps with `narrowLayout='under'` in two framed boxes, each named above it. In the 640px one each step's body sits beside the markers, with a line between them; in the 340px one the number and the title share the first line, the body (the sentence and the two buttons) sits under them from just past the line, and the line still runs down from the first number to the second.",
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical gapSize='big'>
      <StoryRowBox
        className='wide-timeline-box'
        width={640}
        caption='A 640px box: the body beside the markers'
      >
        <ReqoreTimeline items={numberedSteps} narrowLayout='under' size='small' fluid />
      </StoryRowBox>
      <StoryRowBox
        className='narrow-timeline-box'
        width={340}
        caption='A 340px box: the body under the marker and the title'
      >
        <ReqoreTimeline items={numberedSteps} narrowLayout='under' size='small' fluid />
      </StoryRowBox>
    </ReqoreControlGroup>
  ),
  play: async ({ canvasElement }) => {
    const wide = canvasElement.querySelector<HTMLElement>('.wide-timeline-box .reqore-timeline')!;
    const narrow = canvasElement.querySelector<HTMLElement>(
      '.narrow-timeline-box .reqore-timeline'
    )!;
    await waitFor(() => expect(narrow.getAttribute('data-narrow')).toBe('true'));
    await expect(wide.getAttribute('data-narrow')).toBeNull();

    // wide: the body in the column beside the markers, under the title, with the line between steps
    const [wideFirst] = itemEdges(wide);
    await expect(wideFirst.body.left).toBeGreaterThanOrEqual(wideFirst.marker.right);
    await expect(wideFirst.body.left).toBeCloseTo(wideFirst.title.left, 0);
    await expect(wideFirst.line).toBeVisible();

    // narrow: the number and the title on one line, the body under both, starting just past the
    // line down the marker's middle (inside the marker's column, well left of the title)
    const narrowItems = itemEdges(narrow);
    for (const item of narrowItems) {
      await expect(item.title.left).toBeGreaterThanOrEqual(item.marker.right);
      await expect(item.title.top).toBeLessThan(item.marker.bottom);
      await expect(item.body.top).toBeGreaterThanOrEqual(item.marker.bottom);
      await expect(item.body.left).toBeLessThan(item.title.left);
      await expect(item.body.left).toBeGreaterThan(item.marker.left + item.marker.width / 2);
    }
    // the line joins the markers: down the first marker's middle, from under it to the next marker,
    // and the body starts past it
    const [first, second] = narrowItems;
    await expect(first.line).toBeVisible();
    const line = first.line!.getBoundingClientRect();
    await expect(line.left + line.width / 2).toBeCloseTo(
      first.marker.left + first.marker.width / 2,
      0
    );
    await expect(line.top).toBeGreaterThanOrEqual(first.marker.bottom - 0.5);
    await expect(line.bottom).toBeGreaterThanOrEqual(second.marker.top - 0.5);
    await expect(line.top).toBeLessThan(first.body.top);
    await expect(line.bottom).toBeGreaterThan(first.body.bottom);
    await expect(first.body.left).toBeGreaterThan(line.right);
    // the box's width is the body's: nothing of it reaches past the frame
    const frame = canvasElement
      .querySelector('.narrow-timeline-box .story-row-box-frame')!
      .getBoundingClientRect();
    for (const item of itemEdges(narrow)) {
      await expect(item.body.right).toBeLessThanOrEqual(frame.right + 0.5);
    }
  },
};
