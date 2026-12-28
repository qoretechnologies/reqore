import { StoryFn, StoryObj } from '@storybook/react';
import { expect, waitFor } from 'storybook/test';
import { IReqoreCalloutProps, ReqoreCallout } from '../../components/Callout';
import ReqoreButton from '../../components/Button';
import ReqoreControlGroup from '../../components/ControlGroup';
import { ReqoreH4 } from '../../components/Header';
import { ReqoreSpan } from '../../components/Span';
import ReqoreTextarea from '../../components/Textarea';
import { TSizes } from '../../constants/sizes';
import { DEFAULT_INTENTS } from '../../constants/theme';
import { StoryMeta } from '../utils';
import { ALL_SIZES, FlatArg, IntentArg, RadiusSizeArg, SizeArg, argManager } from '../utils/args';

import { ThemedSurfaceComparison } from '../utils/themedSurface';
import { PHONE_STORY } from '../utils/touchScreen';
const { createArg } = argManager<IReqoreCalloutProps>();

const meta = {
  title: 'Display/Callout',
  component: ReqoreCallout,
  parameters: {
    chromatic: {
      viewports: [450, 1440],
    },
  },
  argTypes: {
    ...IntentArg,
    ...FlatArg,
    ...SizeArg,
    ...RadiusSizeArg,
    ...createArg('children', {
      type: 'string',
      name: 'Content',
      defaultValue: 'No records match the current filters.',
    }),
    ...createArg('accentPosition', {
      control: 'select',
      options: ['left', 'top'],
      name: 'Accent position',
      defaultValue: 'left',
    }),
    ...createArg('accentSize', {
      type: 'number',
      name: 'Accent size',
      description: "Pixels, or a TSizes name ('normal' = the 5px default)",
      defaultValue: 5,
    }),
    ...createArg('contentEffect', {
      name: 'Content effect',
    }),
  },
} as StoryMeta<typeof ReqoreCallout>;

export default meta;
type Story = StoryObj<typeof meta>;

const Template: StoryFn<IReqoreCalloutProps> = (args) => (
  <div style={{ width: 1160, maxWidth: '100%' }}>
    <ReqoreCallout {...args} />
  </div>
);

export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Callout in its default configuration.',
      },
    },
  },
  render: Template,
  args: {
    children: 'No records match the current filters.',
  },
};

export const TopAccent: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Callout with a top accent line.',
      },
    },
  },
  render: Template,
  args: {
    accentPosition: 'top',
    children: 'Review the configuration before continuing.',
  },
};

export const Flat: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Callout in its flat variant.',
      },
    },
  },
  render: Template,
  args: {
    children: 'No records match the current filters.',
    flat: true,
  },
};

export const Fluid: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Callout with fluid set so it fills the available horizontal space.',
      },
    },
  },
  render: (args) => <ReqoreCallout {...args} fluid />,
  args: {
    children: 'No records match the current filters.',
  },
};

export const Intents: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Callout at every intent (info, success, warning, danger, pending, muted) so the intent palette is visible side by side.',
      },
    },
  },
  render: (args) => (
    <ReqoreControlGroup vertical fluid gapSize='normal'>
      {Object.keys(DEFAULT_INTENTS).map((intent) => (
        <ReqoreCallout
          key={intent}
          {...args}
          intent={intent as IReqoreCalloutProps['intent']}
          fluid
        >
          {intent} callout accent
        </ReqoreCallout>
      ))}
    </ReqoreControlGroup>
  ),
};

export const Sizes: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Callout at every size (tiny through huge) so the size scale is visible side by side.',
      },
    },
  },
  render: (args) => {
    const sizes = ['tiny', 'small', 'normal', 'big', 'huge'] as const;

    return (
      <ReqoreControlGroup vertical fluid gapSize='normal'>
        {sizes.map((size) => (
          <ReqoreCallout key={size} {...args} size={size} fluid>
            {size} callout
          </ReqoreCallout>
        ))}
      </ReqoreControlGroup>
    );
  },
};

export const Frosted: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Callout with the frosted (translucent + blur) effect.',
      },
    },
  },
  render: Template,
  args: {
    children: 'Important context can use the frosted text effect.',
    contentEffect: {
      frost: true,
    },
  },
};

export const BackgroundEffect: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Callout with a background effect.',
      },
    },
  },
  render: Template,
  args: {
    children: 'Container effects apply to the callout surface.',
    effect: {
      gradient: {
        colors: {
          0: 'info:darken:2',
          100: 'success:darken:2',
        },
        borderColor: 'info',
      },
    },
  },
};

export const ContentEffect: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Callout with a visual effect on the content.',
      },
    },
  },
  render: Template,
  args: {
    children: 'Content effects apply only to the callout text.',
    contentEffect: {
      frost: true,
      uppercase: true,
      spaced: 1,
    },
  },
};

export const WithLabel: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Callout with a label.',
      },
    },
  },
  render: Template,
  args: {
    label: 'Configuration required',
    description:
      'Set up your AI provider before publishing this flow. The build will succeed but runs will fail at execution time.',
    intent: 'warning',
  },
};

export const WithLabelAndRichBody: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Callout with a label and a body given as children rather than a ' +
          '`description`. The description is a paragraph and takes text; children go in ' +
          'the content block, so a body that carries its own blocks — a button row, a ' +
          'list — renders under the label without invalid markup.',
      },
    },
  },
  render: Template,
  args: {
    label: 'Build with the assistant',
    icon: 'Robot2Line',
    intent: 'info',
    children: (
      <>
        Prefer natural language? Open the assistant and describe what you need — it can build and
        edit this service for you, step by step.
        <ReqoreControlGroup style={{ marginTop: '10px' }}>
          <ReqoreButton icon='Robot2Line' intent='info' fixed>
            Create with the assistant
          </ReqoreButton>
          <ReqoreButton icon='BookOpenLine' fixed>
            Read the guide
          </ReqoreButton>
        </ReqoreControlGroup>
      </>
    ),
  },
};

export const WithIcon: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Callout with an icon.',
      },
    },
  },
  render: Template,
  args: {
    label: 'Heads up',
    description: 'Icons inherit the intent colour automatically.',
    icon: 'InformationLine',
    intent: 'info',
  },
};

export const WithBadge: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Callout with a badge.',
      },
    },
  },
  render: Template,
  args: {
    label: 'New release available',
    description: 'A new version of the platform is ready to install.',
    icon: 'AlertLine',
    intent: 'info',
    badge: { label: 'v7.2', intent: 'info' },
  },
};

export const WithMultipleBadges: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Callout with multiple badges.',
      },
    },
  },
  render: Template,
  args: {
    label: 'Pending approvals',
    description: 'Three workflows are waiting for review across two business areas.',
    icon: 'TimeLine',
    intent: 'pending',
    badge: [3, { label: 'high priority', intent: 'danger' }],
  },
};

export const Closable: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Callout in a closable mode.',
      },
    },
  },
  render: Template,
  args: {
    label: 'Cookie notice',
    description: 'We use cookies to improve your experience. Dismiss to acknowledge.',
    icon: 'InformationLine',
    intent: 'info',
    onClose: () => alert('Closed'),
  },
};

export const Bordered: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Callout with a border applied.',
      },
    },
  },
  render: Template,
  args: {
    label: 'Bordered callout',
    description: 'flat={false} renders an intent-coloured border in addition to the accent.',
    icon: 'InformationLine',
    intent: 'info',
    flat: false,
  },
};

export const Square: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Callout in square (chip) mode — a fixed-size slot with no horizontal padding.',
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
          'Renders Callout with a transparent background.',
      },
    },
  },
  render: Template,
  args: {
    label: 'Transparent surface',
    description: 'transparent={true} drops the surface colour, leaving the accent strip visible.',
    icon: 'InformationLine',
    intent: 'info',
    transparent: true,
  },
};

export const Clickable: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Callout in a clickable variant so hover and press states are exercised.',
      },
    },
  },
  render: Template,
  args: {
    label: 'Whole-callout click',
    description: 'Provide onClick (or interactive) to enable hover/lift behaviour.',
    icon: 'CursorLine',
    intent: 'info',
    onClick: () => alert('Callout clicked'),
  },
};

export const Disabled: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Callout in its disabled state.',
      },
    },
  },
  render: Template,
  args: {
    label: 'Disabled callout',
    description: 'Disabled callouts dim and do not respond to hover or click.',
    icon: 'CloseCircleLine',
    disabled: true,
  },
};

export const Tooltip: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Callout with a tooltip attached.',
      },
    },
  },
  render: Template,
  args: {
    children: 'Hover me to see a tooltip.',
    tooltip: 'Callouts expose the same tooltip prop as every other Reqore component.',
  },
};

export const Fixed: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Callout in a fixed-position layout.',
      },
    },
  },
  render: (args) => <ReqoreCallout {...args} fixed />,
  args: {
    label: 'Fixed width callout',
    description: 'fixed={true} prevents the callout from stretching.',
    icon: 'InformationLine',
    intent: 'info',
  },
};

export const CustomTheme: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Callout with a custom theme override applied.',
      },
    },
  },
  render: Template,
  args: {
    label: 'Branded callout',
    description: 'customTheme overrides the surface colour while keeping the accent strip.',
    icon: 'InformationLine',
    customTheme: { main: '#1a1142' },
  },
};

export const FullyComposed: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Callout in a fully composed configuration.',
      },
    },
  },
  render: Template,
  args: {
    label: 'New deploy ready · staging',
    description:
      'Promotion to production is gated on the staging smoke tests; pass them then click Promote.',
    icon: 'RocketLine',
    intent: 'success',
    badge: { label: 'v7.2', intent: 'success' },
    onClose: () => alert('Dismissed'),
    accentSize: 4,
  },
};

export const Raised: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Callout with the raised effect.',
      },
    },
  },
  render: Template,
  args: {
    label: 'Raised callout',
    description: 'Pairs the accent strip with a subtle inset highlight for a tactile surface.',
    icon: 'InformationLine',
    intent: 'info',
    flat: true,
    raised: true,
  },
};

const CALLOUT_SIZES: TSizes[] = ['tiny', 'small', 'normal', 'big', 'huge'];

const renderCalloutMatrix = (variantArgs: Partial<IReqoreCalloutProps>) =>
  CALLOUT_SIZES.map((size) => (
    <ReqoreCallout
      key={size}
      label={`size=${size}`}
      description='No records match the current filters.'
      icon='InformationLine'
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
          'Renders Callout with no padding.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical gapSize='small' style={{ width: 600 }}>
      {renderCalloutMatrix({ padded: false })}
    </ReqoreControlGroup>
  ),
};

export const PaddedHorizontalOnly: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Callout with padding only on the horizontal axis.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical gapSize='small' style={{ width: 600 }}>
      {renderCalloutMatrix({ padded: 'horizontal' })}
    </ReqoreControlGroup>
  ),
};

export const PaddedVerticalOnly: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Callout with padding only on the vertical axis.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical gapSize='small' style={{ width: 600 }}>
      {renderCalloutMatrix({ padded: 'vertical' })}
    </ReqoreControlGroup>
  ),
};

export const CustomPaddingSize: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Callout with a custom padding size.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical gapSize='small' style={{ width: 600 }}>
      {CALLOUT_SIZES.map((size) => (
        <ReqoreCallout
          key={size}
          label={`size=${size}, paddingSize='small'`}
          description='Padding scales independently from text scale'
          icon='InformationLine'
          intent='info'
          size={size}
          paddingSize='small'
        />
      ))}
    </ReqoreControlGroup>
  ),
};

export const RadiusSize: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Callout at every radius size to show the border-radius scale.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical gapSize='small' style={{ width: 600 }}>
      {ALL_SIZES.map((radiusSize) => (
        <ReqoreCallout
          key={radiusSize}
          label={`radiusSize="${radiusSize}"`}
          description='radiusSize lets the callout corner roundness scale independently from its size prop.'
          icon='InformationLine'
          intent='info'
          radiusSize={radiusSize}
          size='normal'
        />
      ))}
    </ReqoreControlGroup>
  ),
};

/** reqore#677: a callout with an icon and a description but no label — the
 *  shape an inline hint takes. The description is rendered a size step below
 *  the callout, so its line is shorter than the icon, and top-aligning the two
 *  left the sentence floating above the glyph (3px between the centres at
 *  `small`, more at a phone's zoom). With no label line for the icon to sit on
 *  it is centred on the text instead. */
export const DescriptionOnly: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders description-only callouts (icon + description, no label) at every size, plus one whose description wraps. The icon is centred on the text: the play measures the icon and the text line and expects their vertical centres to agree within a pixel on every single-line callout. Compare With Icon, where a label keeps the icon on the label line.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical fluid gapSize='normal'>
      {ALL_SIZES.map((size) => (
        <ReqoreCallout
          key={size}
          size={size}
          intent='info'
          icon='InformationLine'
          description={`This template needs these app connections (${size}). Create or authorize them here before applying the template.`}
          fluid
        />
      ))}
      <div style={{ width: 360 }}>
        <ReqoreCallout
          size='small'
          intent='warning'
          icon='AlertLine'
          description='A description that wraps to several lines keeps its icon centred on the message rather than pinned to a first line it does not match.'
          fluid
        />
      </div>
    </ReqoreControlGroup>
  ),
  play: async () => {
    await waitFor(() => {
      const callouts = Array.from(document.querySelectorAll<HTMLElement>('.reqore-callout'));
      expect(callouts.length).toBe(ALL_SIZES.length + 1);
      // Every single-line callout: the icon's centre is the text line's centre.
      callouts.slice(0, ALL_SIZES.length).forEach((callout) => {
        const icon = callout.querySelector('.reqore-callout-icon')!.getBoundingClientRect();
        const text = callout.querySelector('.reqore-callout-description')!.getBoundingClientRect();
        const iconMid = icon.top + icon.height / 2;
        const textMid = text.top + text.height / 2;
        expect(Math.abs(iconMid - textMid)).toBeLessThanOrEqual(1);
      });
    });
  },
};

/** reqore#677, the other half: a callout with an icon and a label but no
 *  description. The label is body text at the callout's own size, but its line
 *  box still runs 2-7px short of the icon (15px against 17px at small, 26px
 *  against 33px at huge), so top-aligning left the text above the glyph —
 *  3.5px between the centres at huge. One piece of text on its own is centred
 *  on the icon, whichever piece it is. */
export const LabelOnly: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders label-only callouts (icon + label, no description) at every size. The icon is centred on the label: the play measures both and expects their vertical centres to agree within a pixel. Compare With Icon, where a description under the label keeps the icon on the label line.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical fluid gapSize='normal'>
      {ALL_SIZES.map((size) => (
        <ReqoreCallout
          key={size}
          size={size}
          intent='info'
          icon='InformationLine'
          label={`This template needs these app connections (${size})`}
          fluid
        />
      ))}
    </ReqoreControlGroup>
  ),
  play: async () => {
    await waitFor(() => {
      const callouts = Array.from(document.querySelectorAll<HTMLElement>('.reqore-callout'));
      expect(callouts.length).toBe(ALL_SIZES.length);
      callouts.forEach((callout) => {
        const icon = callout.querySelector('.reqore-callout-icon')!.getBoundingClientRect();
        const text = callout.querySelector('.reqore-callout-label')!.getBoundingClientRect();
        const iconMid = icon.top + icon.height / 2;
        const textMid = text.top + text.height / 2;
        expect(Math.abs(iconMid - textMid)).toBeLessThanOrEqual(1);
      });
    });
  },
};

export const ThemedPanelSurface: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders a neutral and a warning callout on the default and on the themed surface: the neutral one takes the panel surface and hairline, the warning one keeps its intent.',
      },
    },
  },
  render: () => (
    <ThemedSurfaceComparison>
      <ReqoreCallout label='Neutral callout' description='Sits on the panel surface.' />
      <ReqoreCallout intent='warning' label='Warning callout' description='Keeps its intent.' />
    </ThemedSurfaceComparison>
  ),
};

export const ContentFillsTheCallout: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders a callout whose only content is a short sentence above a full-width box. The content fills the callout, so the box spans it rather than stopping at the width of the sentence.',
      },
    },
  },
  render: () => (
    <ReqoreCallout intent='danger'>
      <div>A short sentence.</div>
      <div
        data-testid='full-width-box'
        style={{ width: '100%', padding: 8, border: '1px solid currentColor', boxSizing: 'border-box' }}
      >
        Full width
      </div>
    </ReqoreCallout>
  ),
  play: async ({ canvasElement }) => {
    const box = canvasElement.querySelector('[data-testid="full-width-box"]') as HTMLElement;
    const content = canvasElement.querySelector('.reqore-callout-content') as HTMLElement;
    const callout = canvasElement.querySelector('.reqore-callout') as HTMLElement;
    await waitFor(() => expect(box).toBeTruthy());
    // the content is as wide as the callout leaves it (the icon aside), and the box fills it
    await expect(content.getBoundingClientRect().width).toBeGreaterThan(
      callout.getBoundingClientRect().width * 0.8
    );
    await expect(Math.round(box.getBoundingClientRect().width)).toBe(
      Math.round(content.getBoundingClientRect().width)
    );
  },
};

/** A host laid out as a flex column, as a dialog body or a form is: taller than what it holds. */
const COLUMN_HOST: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 12,
  width: 480,
  height: 520,
  padding: 12,
  boxSizing: 'border-box',
  outline: '1px dashed rgba(127, 127, 127, 0.5)',
};

export const FluidFillsTheWidthNeverTheHeight: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'A fluid callout and a fluid textarea in a column host 520px tall (dashed): each is the host\'s full width and only as tall as what it holds, not the column\'s whole height. Below, in a row, a fluid textarea beside a button still fills the rest of the row.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical gapSize='big'>
      <div className='column-host' style={COLUMN_HOST}>
        <ReqoreCallout className='fluid-callout' fluid intent='info' label='Heads up'>
          The order sync runs every five minutes.
        </ReqoreCallout>
        <ReqoreTextarea fluid value='A note on the order.' onChange={() => undefined} />
      </div>
      <div className='row-host' style={{ display: 'flex', gap: 12, width: 480 }}>
        <ReqoreButton fixed>Attach</ReqoreButton>
        <ReqoreTextarea fluid value='Beside a button' onChange={() => undefined} />
      </div>
    </ReqoreControlGroup>
  ),
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector('.column-host') as HTMLElement;
    const inner = host.clientWidth - 24;
    const callout = host.querySelector('.fluid-callout') as HTMLElement;
    const textarea = host.querySelector('.reqore-control-wrapper') as HTMLElement;

    await waitFor(() => expect(callout.getBoundingClientRect().height).toBeGreaterThan(0));
    for (const [name, element] of [
      ['callout', callout],
      ['textarea', textarea],
    ] as const) {
      const box = element.getBoundingClientRect();
      await expect(Math.round(box.width), `a fluid ${name} is the host's full width`).toBe(inner);
      await expect(box.height, `a fluid ${name} is not the column's whole height`).toBeLessThan(200);
    }

    // in a row it still fills what is left beside the button
    const row = canvasElement.querySelector('.row-host') as HTMLElement;
    const button = row.querySelector('.reqore-button') as HTMLElement;
    const rowTextarea = row.querySelector('.reqore-control-wrapper') as HTMLElement;
    await expect(
      Math.round(rowTextarea.getBoundingClientRect().width),
      'a fluid textarea fills the rest of a row'
    ).toBe(Math.round(row.clientWidth - button.getBoundingClientRect().width - 12));
  },
};

/** Where a callout's words start and end, and where its row of actions is. */
const actionsAndWords = (callout: Element) => {
  const row = callout.querySelector<HTMLElement>('.reqore-callout-action-row');
  if (!row) {
    throw new Error('the row of actions is missing');
  }
  const words = Array.from(
    callout.querySelectorAll<HTMLElement>(
      '.reqore-callout-label, .reqore-callout-description, .reqore-callout-content'
    )
  ).map((element) => element.getBoundingClientRect());
  return {
    row: row.getBoundingClientRect(),
    buttons: Array.from(row.querySelectorAll<HTMLElement>('.reqore-callout-action')).map(
      (button) => button.getBoundingClientRect()
    ),
    wordsLeft: Math.round(Math.min(...words.map((box) => box.left))),
    wordsBottom: Math.round(Math.max(...words.map((box) => box.bottom))),
    callout: callout.getBoundingClientRect(),
  };
};

/** The actions start on the words' edge, under them, inside the callout. */
const expectActionsUnderTheWords = async (callout: Element) => {
  const { row, buttons, wordsLeft, wordsBottom, callout: box } = actionsAndWords(callout);
  await expect(Math.round(row.left)).toBe(wordsLeft);
  await expect(Math.round(buttons[0].left)).toBe(wordsLeft);
  await expect(Math.round(row.top)).toBeGreaterThan(wordsBottom);
  for (const button of buttons) {
    await expect(Math.round(button.right)).toBeLessThanOrEqual(Math.round(box.right));
  }
};

export const WithActions: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders three callouts with `actions`: a label, a description and two buttons; a sentence of children and one button; and a label and two buttons in a danger callout. Each row of buttons sits under the words, starting on their edge rather than under the icon, at the callout\'s size.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical gapSize='big' style={{ width: 560 }}>
      <ReqoreCallout
        className='next-step'
        icon='ArrowRightCircleLine'
        label='What to do'
        description='Check the connection, then run the export again.'
        actions={[
          { label: 'Run again', icon: 'RefreshLine', intent: 'info' },
          { label: 'Open the connection' },
        ]}
      />
      <ReqoreCallout
        className='children-only'
        icon='InformationLine'
        actions={[{ label: 'See the runs', rightIcon: 'ArrowRightLine' }]}
      >
        The export failed twice tonight.
      </ReqoreCallout>
      <ReqoreCallout
        className='label-only'
        intent='danger'
        icon='ErrorWarningLine'
        label='The export stopped'
        actions={[{ label: 'Run again', intent: 'danger' }, { label: 'Dismiss' }]}
      />
    </ReqoreControlGroup>
  ),
  play: async ({ canvasElement }) => {
    for (const name of ['next-step', 'children-only', 'label-only']) {
      await expectActionsUnderTheWords(canvasElement.querySelector(`.${name}`)!);
    }
  },
};

export const ActionsWrapOnAPhone: Story = {
  tags: ['touch'],
  globals: PHONE_STORY.globals,
  parameters: {
    ...PHONE_STORY.parameters,
    docs: {
      description: {
        story:
          "Renders a callout with a label, a description and three actions across a phone's width (390px). The buttons that do not fit go to the next line, still starting on the words' edge, and none runs past the callout.",
      },
    },
  },
  render: () => (
    <ReqoreCallout
      className='phone-callout'
      icon='ArrowRightCircleLine'
      label='What to do'
      description='Check the connection, then run the export again.'
      actions={[
        { label: 'Run again', icon: 'RefreshLine', intent: 'info' },
        { label: 'Open the connection' },
        { label: 'See the runs' },
      ]}
    />
  ),
  play: async ({ canvasElement }) => {
    const callout = canvasElement.querySelector('.phone-callout')!;
    await expectActionsUnderTheWords(callout);
    // more than one line of buttons: the last starts below the first
    const { buttons, wordsLeft } = actionsAndWords(callout);
    await expect(Math.round(buttons[buttons.length - 1].top)).toBeGreaterThan(
      Math.round(buttons[0].top)
    );
    await expect(Math.round(buttons[buttons.length - 1].left)).toBe(wordsLeft);
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
  },
};

const CARD_GRID = {
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: 16,
  width: 640,
} as const;

const CARD_COLUMN = { display: 'flex', flexDirection: 'column', gap: 8 } as const;

export const CardsInARowEndLevel: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders two cards side by side, each under its heading in a grid column, that ' +
          'fill the rest of their column (`fill`). One has a short description and an author row as its ' +
          'children, the other a long description and a row of actions. The cards end level, ' +
          'their words start on one line, and the author row and the actions sit on one line ' +
          'at the bottom edge.',
      },
    },
  },
  render: () => (
    <div style={CARD_GRID}>
      <div className='card-column' style={CARD_COLUMN}>
        <ReqoreH4>Easiest to start</ReqoreH4>
        <ReqoreCallout
          className='card-short'
          fill
          flat={false}
          icon='SeedlingLine'
          label='Sync new orders'
          description='Copies each new order to the warehouse.'
        >
          <ReqoreControlGroup className='card-footer' spaceBetween fluid>
            <ReqoreSpan size='small'>By the integrations team</ReqoreSpan>
            <ReqoreSpan size='small'>4.8 (32)</ReqoreSpan>
          </ReqoreControlGroup>
        </ReqoreCallout>
      </div>
      <div className='card-column' style={CARD_COLUMN}>
        <ReqoreH4>Made for your apps</ReqoreH4>
        <ReqoreCallout
          className='card-long'
          fill
          flat={false}
          icon='PlugLine'
          label='Reconcile invoices'
          description={
            'Matches each paid invoice in the accounting app with its order, flags the ones ' +
            'that differ, and sends a summary to the finance channel at the end of the day.'
          }
          actions={[{ label: 'Open' }, { label: 'Install', intent: 'info' }]}
        />
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [short, long] = await waitFor(() => {
      const found = ['.card-short', '.card-long'].map((selector) =>
        canvasElement.querySelector<HTMLElement>(selector)
      );
      expect(found.every(Boolean)).toBe(true);
      return found as HTMLElement[];
    });
    const box = (element: Element) => element.getBoundingClientRect();
    // each fills the rest of its column, under its heading
    for (const card of [short, long]) {
      const column = card.closest('.card-column')!;
      const heading = column.querySelector('h4')!;
      await expect(Math.abs(box(card).bottom - box(column).bottom)).toBeLessThanOrEqual(1);
      await expect(box(card).top).toBeGreaterThan(box(heading).bottom);
    }
    await expect(Math.abs(box(short).height - box(long).height)).toBeLessThanOrEqual(1);
    // the words start together
    const labelTop = (card: Element) => box(card.querySelector('.reqore-callout-label')!).top;
    await expect(Math.abs(labelTop(short) - labelTop(long))).toBeLessThanOrEqual(1);
    // the last rows sit at the bottom edge, on one line
    const footer = short.querySelector('.reqore-callout-content')!;
    const actions = long.querySelector('.reqore-callout-action-row')!;
    await expect(Math.abs(box(footer).bottom - box(actions).bottom)).toBeLessThanOrEqual(1);
    const padding = parseFloat(getComputedStyle(short).paddingBottom);
    await expect(box(short).bottom - box(footer).bottom).toBeLessThanOrEqual(padding + 2);
    // with room above it: the short card's footer is well below its description
    const description = short.querySelector('.reqore-callout-description')!;
    await expect(box(footer).top - box(description).bottom).toBeGreaterThan(20);
  },
};

const CLOSE_SIZES = ['small', 'normal', 'big'] as const;

export const TheCloseIconEndsAsFarInAsTheWordsStart: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Renders a small, a normal and a big callout with a close button. Its X ends as far from the callout's right edge as the callout's icon starts from the accent on the left, and the button's unseen box stays inside the callout.",
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical gapSize='big'>
      {CLOSE_SIZES.map((size) => (
        <div key={size} style={{ width: 420 }}>
          <ReqoreCallout
            size={size}
            icon='InformationLine'
            label='The export has finished'
            description='The file is ready to download.'
            onClose={() => undefined}
          />
        </div>
      ))}
    </ReqoreControlGroup>
  ),
  play: async ({ canvasElement }) => {
    await waitFor(() => {
      const callouts = Array.from(canvasElement.querySelectorAll<HTMLElement>('.reqore-callout'));
      expect(callouts).toHaveLength(CLOSE_SIZES.length);

      for (const callout of callouts) {
        const button = callout.querySelector<HTMLElement>('.reqore-callout-close')!;
        const shapes = Array.from(button.querySelectorAll('svg path'));
        expect(shapes.length).toBeGreaterThan(0);
        const drawn = Math.max(...shapes.map((shape) => shape.getBoundingClientRect().right));
        const box = callout.getBoundingClientRect();
        const { paddingRight, borderRightWidth } = getComputedStyle(callout);
        const contentEnd = box.right - parseFloat(paddingRight) - parseFloat(borderRightWidth);

        expect(Math.abs(drawn - contentEnd)).toBeLessThanOrEqual(1);
        expect(button.getBoundingClientRect().right).toBeLessThan(box.right);
      }
    });
  },
};
