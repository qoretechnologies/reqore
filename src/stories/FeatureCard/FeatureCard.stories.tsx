import { StoryFn, StoryObj } from '@storybook/react';
import { expect, fireEvent, fn } from 'storybook/test';
import ReqoreControlGroup from '../../components/ControlGroup';
import ReqoreTag from '../../components/Tag';
import { IReqoreFeatureCardProps, ReqoreFeatureCard } from '../../components/FeatureCard';
import { PADDING_FROM_SIZE, TSizes } from '../../constants/sizes';
import { DEFAULT_INTENTS } from '../../constants/theme';
import { StoryMeta } from '../utils';
import { ALL_SIZES, FlatArg, IntentArg, RadiusSizeArg, SizeArg, argManager } from '../utils/args';

import { ThemedSurfaceComparison } from '../utils/themedSurface';
const { createArg } = argManager<IReqoreFeatureCardProps>();

const meta = {
  title: 'Display/Feature Card',
  component: ReqoreFeatureCard,
  parameters: {
    chromatic: {
      viewports: [450, 1440],
    },
  },
  args: {
    label: 'Getting started',
    description:
      'A focused summary card for onboarding steps, feature explanations, or product highlights.',
    marker: 'line',
  },
  argTypes: {
    ...IntentArg,
    ...FlatArg,
    ...SizeArg,
    ...RadiusSizeArg,
    ...createArg('label', {
      type: 'string',
      name: 'Label',
      defaultValue: 'Getting started',
    }),
    ...createArg('description', {
      type: 'string',
      name: 'Description',
      defaultValue:
        'A focused summary card for onboarding steps, feature explanations, or product highlights.',
    }),
    ...createArg('marker', {
      control: 'select',
      options: ['line', 'number', 'none'],
      name: 'Marker',
      defaultValue: 'line',
    }),
    ...createArg('markerLabel', {
      type: 'string',
      name: 'Marker label',
      defaultValue: '01',
    }),
  },
} as StoryMeta<typeof ReqoreFeatureCard>;

export default meta;
type Story = StoryObj<typeof meta>;

const Template: StoryFn<IReqoreFeatureCardProps> = (args) => (
  <div style={{ width: 760, maxWidth: '100%' }}>
    <ReqoreFeatureCard {...args} />
  </div>
);

export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders FeatureCard in its default configuration.',
      },
    },
  },
  render: Template,
};

export const Numbered: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders FeatureCard with items numbered.',
      },
    },
  },
  render: Template,
  args: {
    label: 'Define the goal',
    description:
      'Capture the user need, current state, and desired outcome before choosing the next action.',
    marker: 'number',
    markerLabel: '01',
  },
};

export const Intents: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders FeatureCard at every intent (info, success, warning, danger, pending, muted) so the intent palette is visible side by side.',
      },
    },
  },
  render: (args) => (
    <ReqoreControlGroup wrap gapSize='normal'>
      {Object.keys(DEFAULT_INTENTS).map((intent) => (
        <div key={intent} style={{ width: 320 }}>
          <ReqoreFeatureCard
            {...args}
            intent={intent as IReqoreFeatureCardProps['intent']}
            label={`${intent} card`}
            description='Intent changes the marker color while preserving the card surface.'
            marker='line'
          />
        </div>
      ))}
    </ReqoreControlGroup>
  ),
};

export const Sizes: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders FeatureCard at every size (tiny through huge) so the size scale is visible side by side.',
      },
    },
  },
  render: (args) => {
    const sizes = ['tiny', 'small', 'normal', 'big', 'huge'] as const;

    return (
      <ReqoreControlGroup wrap gapSize='normal'>
        {sizes.map((size) => (
          <div key={size} style={{ width: 320 }}>
            <ReqoreFeatureCard
              {...args}
              size={size}
              label={`${size} card`}
              description='The card adapts padding, label, marker, and description sizing.'
              marker='line'
            />
          </div>
        ))}
      </ReqoreControlGroup>
    );
  },
};

export const Flat: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders FeatureCard in its flat variant.',
      },
    },
  },
  render: Template,
  args: {
    flat: true,
  },
};

export const Fluid: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders FeatureCard with fluid set so it fills the available horizontal space.',
      },
    },
  },
  render: (args) => <ReqoreFeatureCard {...args} fluid />,
};

export const FrostedLabel: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders FeatureCard with a frosted-effect label.',
      },
    },
  },
  render: Template,
  args: {
    label: 'Glass label treatment',
    description: 'Frosted text effect can be used on card labels through regular effect props.',
    marker: 'line',
    labelEffect: {
      frost: true,
    },
  },
};

export const Bordered: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders FeatureCard with a border applied.',
      },
    },
  },
  render: Template,
  args: {
    label: 'Bordered card',
    description: 'flat={false} renders an intent-coloured border around the card.',
    intent: 'info',
    flat: false,
  },
};

export const Square: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders FeatureCard in square (chip) mode — a fixed-size slot with no horizontal padding.',
      },
    },
  },
  render: Template,
  args: {
    label: 'Square corners',
    description: 'rounded={false} removes the corner radius.',
    rounded: false,
  },
};

export const Transparent: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders FeatureCard with a transparent background.',
      },
    },
  },
  render: Template,
  args: {
    label: 'Transparent surface',
    description: 'transparent={true} drops the tinted background, leaving the border + marker.',
    intent: 'warning',
    transparent: true,
  },
};

export const Clickable: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders FeatureCard in a clickable variant so hover and press states are exercised.',
      },
    },
  },
  render: Template,
  args: {
    label: 'Clickable card',
    description: 'Provide onClick (or interactive) to enable hover/lift behaviour.',
    onClick: () => alert('Card clicked'),
  },
};

export const Disabled: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders FeatureCard in its disabled state.',
      },
    },
  },
  render: Template,
  args: {
    label: 'Disabled card',
    description: 'Disabled cards dim and do not respond to hover or click.',
    disabled: true,
    onClick: () => {
      // no-op while disabled
    },
  },
};

export const Tooltip: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders FeatureCard with a tooltip attached.',
      },
    },
  },
  render: Template,
  args: {
    label: 'With tooltip',
    description: 'Hover the card to see a contextual tooltip.',
    tooltip: 'Cards expose the same tooltip prop as every other Reqore component.',
  },
};

export const Fixed: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders FeatureCard in a fixed-position layout.',
      },
    },
  },
  render: (args) => <ReqoreFeatureCard {...args} fixed />,
  args: {
    label: 'Fixed width card',
    description: 'fixed={true} prevents the card from stretching.',
  },
};

export const WithBadge: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders FeatureCard with a badge.',
      },
    },
  },
  render: Template,
  args: {
    label: 'Just shipped',
    description: 'Badges render to the right of the label using the standard TReqoreBadge type.',
    badge: { label: 'New', intent: 'success' },
    intent: 'success',
  },
};

export const WithMultipleBadges: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders FeatureCard with multiple badges.',
      },
    },
  },
  render: Template,
  args: {
    label: 'Pricing tier',
    description: 'Pass an array of badges to surface several pieces of metadata at once.',
    badge: [
      { label: 'v2', minimal: true },
      { label: 'beta', intent: 'warning', minimal: true },
    ],
  },
};

export const NoWrap: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders FeatureCard with content forced onto a single line.',
      },
    },
  },
  render: (args) => (
    <div style={{ width: 320 }}>
      <ReqoreFeatureCard {...args} />
    </div>
  ),
  args: {
    label: 'Process incoming order with strict SKU validation',
    description:
      'Routes Shopify orders into the warehouse pipeline and validates each line against the master catalog before fulfilment.',
    wrap: false,
  },
};

export const WithEffects: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders FeatureCard with a set of visual effects applied to different items.',
      },
    },
  },
  render: Template,
  args: {
    label: 'Effects everywhere',
    description: 'Background gradient, label uppercase, italic description.',
    intent: 'info',
    effect: {
      gradient: {
        colors: { 0: 'info:darken:5', 100: 'transparent' },
        direction: 'to right',
      },
    },
    labelEffect: { weight: 'bold', uppercase: true, spaced: 1 },
    descriptionEffect: { italic: true },
  },
};

export const CustomTheme: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders FeatureCard with a custom theme override applied.',
      },
    },
  },
  render: Template,
  args: {
    label: 'Branded card',
    description: 'customTheme overrides the surface colour while keeping the same primitives.',
    customTheme: { main: '#1a1142' },
  },
};

export const Raised: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders FeatureCard with the raised effect.',
      },
    },
  },
  render: Template,
  args: {
    label: 'Raised card',
    description:
      'Inset top highlight + bottom shadow. Pairs with `flat={true}` to add depth without a hard border.',
    intent: 'info',
    flat: true,
    raised: true,
  },
};

const FEATURE_CARD_SIZES: TSizes[] = ['tiny', 'small', 'normal', 'big', 'huge'];

const renderFeatureCardMatrix = (variantArgs: Partial<IReqoreFeatureCardProps>) =>
  FEATURE_CARD_SIZES.map((size) => (
    <ReqoreFeatureCard
      key={size}
      label={`size=${size}`}
      description='Spotlight a feature with a marker, label and description.'
      intent='info'
      size={size}
      {...variantArgs}
    />
  ));

export const Unpadded: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders FeatureCard with no padding.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical gapSize='small' style={{ width: 600 }}>
      {renderFeatureCardMatrix({ padded: false })}
    </ReqoreControlGroup>
  ),
};

export const PaddedHorizontalOnly: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders FeatureCard with padding only on the horizontal axis.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical gapSize='small' style={{ width: 600 }}>
      {renderFeatureCardMatrix({ padded: 'horizontal' })}
    </ReqoreControlGroup>
  ),
};

export const PaddedVerticalOnly: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders FeatureCard with padding only on the vertical axis.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical gapSize='small' style={{ width: 600 }}>
      {renderFeatureCardMatrix({ padded: 'vertical' })}
    </ReqoreControlGroup>
  ),
};

export const RadiusSize: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders FeatureCard at every radius size to show the border-radius scale. Only the corner changes: every card keeps its 24px sides and is as wide as the others, because 24px down the curve of even the massive corner no longer reaches the label.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical gapSize='small' style={{ width: 600 }}>
      {ALL_SIZES.map((radiusSize) => (
        <ReqoreFeatureCard
          key={radiusSize}
          icon='StarLine'
          marker='icon'
          size='normal'
          radiusSize={radiusSize}
          label={`radiusSize="${radiusSize}"`}
          description='radiusSize decouples corner roundness from the size prop.'
        />
      ))}
    </ReqoreControlGroup>
  ),
  play: async ({ canvasElement }) => {
    const cards = Array.from(canvasElement.querySelectorAll<HTMLElement>('.reqore-feature-card'));

    await expect(cards).toHaveLength(ALL_SIZES.length);

    // the padding its size asks for, three steps, whatever the corner
    cards.forEach((card) =>
      expect(getComputedStyle(card).paddingLeft).toBe(`${PADDING_FROM_SIZE.normal * 3}px`)
    );

    // and so one width: the same description sets every card's, and a big corner adds nothing to it
    const widths = cards.map((card) => card.getBoundingClientRect().width);

    widths.forEach((width) => expect(Math.abs(width - widths[0])).toBeLessThanOrEqual(1));
  },
};

export const MultipleGradients: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders FeatureCard with layered gradient effects.',
      },
    },
  },
  render: Template,
  args: {
    label: 'Layered gradients',
    description:
      'effect.gradient accepts an array — each entry is stacked as a CSS background-image layer in order.',
    radiusSize: 'huge',
    effect: {
      gradient: [
        {
          type: 'radial',
          shape: 'ellipse',
          direction: 'at 0% 0%',
          colors: {
            0: '#0066ff:darken:1:0.6',
            60: '#0066ff:darken:1:0',
            100: '#0066ff:darken:1:0',
          },
        },
        {
          type: 'radial',
          shape: 'ellipse',
          direction: 'at 100% 100%',
          colors: {
            0: '#ff3da6:darken:1:0.55',
            60: '#ff3da6:darken:1:0',
            100: '#ff3da6:darken:1:0',
          },
        },
        {
          type: 'linear',
          direction: '180deg',
          colors: { 0: '#15151c', 100: '#0b0b10' },
        },
      ],
    },
  },
};

export const CustomPaddingSize: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders FeatureCard with a custom padding size.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical gapSize='small' style={{ width: 600 }}>
      {FEATURE_CARD_SIZES.map((size) => (
        <ReqoreFeatureCard
          key={size}
          label={`size=${size}, paddingSize='small'`}
          description='Padding scales independently from text scale'
          intent='info'
          size={size}
          paddingSize='small'
        />
      ))}
    </ReqoreControlGroup>
  ),
};

/* ------------------------------------------------------------------------------------------------
 * actions / footer
 * ---------------------------------------------------------------------------------------------- */

const PROBLEMS = [
  {
    label: 'Double shipments',
    icon: 'FileCopyLine' as const,
    description: 'A workflow fails and retries. Two shipments go out.',
  },
  {
    label: 'Silent failures',
    icon: 'NotificationOffLine' as const,
    description:
      'The sync failed at 2am. No one got an alert, and the first to notice was a customer calling about a missing order the next morning.',
  },
  {
    label: 'Stuck orders',
    icon: 'PauseCircleLine' as const,
    description: 'An order waits at payment capture for nineteen hours.',
  },
];

const onCardClick = fn();
const onFixClick = fn();

const ProblemCards = ({ fluidActions }: { fluidActions?: boolean }) => (
  <div
    className='story-cards'
    style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
      gap: 20,
      maxWidth: 960,
      alignItems: 'stretch',
    }}
  >
    {PROBLEMS.map((problem) => (
      <ReqoreFeatureCard
        key={problem.label}
        {...problem}
        marker='icon'
        intent='warning'
        flat
        raised
        onClick={onCardClick}
        actions={[
          {
            label: 'Show me the fix',
            icon: 'ArrowRightLine',
            intent: 'info',
            fluid: fluidActions,
            onClick: onFixClick,
          },
        ]}
      />
    ))}
  </div>
);

const footerRows = (canvasElement: HTMLElement) =>
  Array.from(canvasElement.querySelectorAll('.reqore-feature-card-footer')) as HTMLElement[];

const expectFootersInOneLine = async (canvasElement: HTMLElement) => {
  const tops = footerRows(canvasElement).map((row) => Math.round(row.getBoundingClientRect().top));

  await expect(tops).toHaveLength(3);
  // The cards stretch to the tallest; each footer sits at its card's bottom, so in one row
  // of cards they share a line whatever the length of each description.
  await expect(new Set(tops).size).toBe(1);
  footerRows(canvasElement).forEach((row) => {
    const card = row.closest('.reqore-feature-card') as HTMLElement;
    const bottomPadding = parseFloat(getComputedStyle(card).paddingBottom);
    const contentBottom = card.getBoundingClientRect().bottom - bottomPadding;
    expect(Math.abs(contentBottom - row.getBoundingClientRect().bottom)).toBeLessThanOrEqual(1.5);
  });
};

const expectActionStopsAtTheButton = async (canvasElement: HTMLElement) => {
  onCardClick.mockClear();
  onFixClick.mockClear();

  await fireEvent.click(canvasElement.querySelector('.reqore-feature-card-action') as HTMLElement);
  await expect(onFixClick).toHaveBeenCalledTimes(1);
  await expect(onCardClick).not.toHaveBeenCalled();
};

export const Actions: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders three clickable problem cards with an "Show me the fix" action each: the cards stretch to the tallest, and each action sits at its card\'s bottom edge, so the three buttons share one line. Clicking an action runs the action, not the card.',
      },
    },
  },
  render: () => <ProblemCards />,
  play: async ({ canvasElement }) => {
    await expectFootersInOneLine(canvasElement);
    await expectActionStopsAtTheButton(canvasElement);
  },
};

export const ActionsLight: Story = {
  args: { mainTheme: '#f4f4f4' } as Story['args'],
  parameters: {
    docs: {
      description: {
        story:
          'Renders the three problem cards with their actions on a light theme, the buttons still on one line at the cards\' bottom edges.',
      },
    },
  },
  render: () => <ProblemCards />,
  play: async ({ canvasElement }) => expectFootersInOneLine(canvasElement),
};

export const ActionsMobile: Story = {
  parameters: {
    viewport: { defaultViewport: 'mobile1' },
    qlip: { viewport: { width: 380, height: 1000 } },
    docs: {
      description: {
        story:
          'Renders the problem cards on a phone-width screen (380px): one column, each action `fluid` across its card, and nothing wider than the screen.',
      },
    },
  },
  render: () => <ProblemCards fluidActions />,
  play: async ({ canvasElement }) => {
    const actions = Array.from(
      canvasElement.querySelectorAll('.reqore-feature-card-action')
    ) as HTMLElement[];

    await expect(actions).toHaveLength(3);
    actions.forEach((action) => {
      const row = action.closest('.reqore-feature-card-footer') as HTMLElement;
      const width = action.getBoundingClientRect().width;
      expect(Math.abs(width - row.clientWidth)).toBeLessThanOrEqual(1);
    });
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth + 1);
  },
};

export const Footer: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders cards with a `footer`: a tag group and a "Learn more" action in one row; a price before a "Buy" action, right-aligned with `footerProps`; and a footer of text only.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup gapSize='big' verticalAlign='flex-start' wrap>
      <div style={{ width: 300 }}>
        <ReqoreFeatureCard
          label='Connectors'
          description='Talk to 200+ systems out of the box.'
          marker='icon'
          icon='PlugLine'
          footer={
            <ReqoreControlGroup gapSize='tiny'>
              <ReqoreTag label='SAP' size='small' />
              <ReqoreTag label='Salesforce' size='small' />
            </ReqoreControlGroup>
          }
          actions={[{ label: 'Learn more', minimal: true, rightIcon: 'ArrowRightLine' }]}
        />
      </div>
      <div style={{ width: 300 }}>
        <ReqoreFeatureCard
          label='Pro plan'
          description='Everything a growing team needs.'
          marker='number'
          markerLabel='02'
          footer={<strong className='story-price'>$49 / month</strong>}
          footerProps={{ horizontalAlign: 'flex-end' }}
          actions={[{ label: 'Buy', intent: 'success' }]}
        />
      </div>
      <div style={{ width: 300 }}>
        <ReqoreFeatureCard
          label='Docs'
          description='Read how it works.'
          marker='line'
          footer='Updated September 2026'
        />
      </div>
    </ReqoreControlGroup>
  ),
  play: async ({ canvasElement }) => {
    const [tags, priced, text] = footerRows(canvasElement);

    // The footer content comes first, then the actions, in one row.
    await expect(tags.firstElementChild?.querySelectorAll('.reqore-tag')).toHaveLength(2);
    await expect(tags.lastElementChild?.classList.contains('reqore-feature-card-action')).toBe(
      true
    );
    const [content, buy] = Array.from(priced.children).map((child) =>
      child.getBoundingClientRect()
    );
    const middle = (box: DOMRect) => box.top + box.height / 2;
    await expect(Math.abs(middle(content) - middle(buy))).toBeLessThan(2);
    // Right-aligned: the action ends where the row does.
    await expect(Math.abs(buy.right - priced.getBoundingClientRect().right)).toBeLessThanOrEqual(1);
    await expect(text.textContent).toBe('Updated September 2026');
  },
};

export const ThemedPanelSurface: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders a feature card on the default and on the themed surface: with `theme.panel` set the card sits on the panel surface.',
      },
    },
  },
  render: () => (
    <ThemedSurfaceComparison>
      <ReqoreFeatureCard
        label='Getting started'
        description='A focused summary card for onboarding steps.'
        marker='line'
      />
    </ThemedSurfaceComparison>
  ),
};
