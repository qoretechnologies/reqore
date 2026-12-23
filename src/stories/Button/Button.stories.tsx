import { StoryFn, StoryObj } from '@storybook/react';
import { noop } from 'lodash';
import { forwardRef, useState } from 'react';
import { createPortal } from 'react-dom';
import styled from 'styled-components';
import { expect, fireEvent, userEvent, waitFor } from 'storybook/test';
import { _testsWaitForText } from '../../../__tests__/utils';
import ReqoreButton from '../../components/Button';
import {
  ReqoreCardStack,
  ReqoreControlGroup,
  ReqoreDropdown,
  ReqoreKeyboardShortcut,
  ReqoreMessage,
  ReqorePanel,
  ReqoreVerticalSpacer,
} from '../../index';
import { StoryMeta } from '../utils';
import { StoryForm, storyFormText } from '../utils/formPreview';
import { ALL_SIZES, IconArg, RadiusSizeArg, SizeArg } from '../utils/args';
import { expectControlsInside, expectWordsWhole } from '../utils/controlsInside';
import { StoryRowBox } from '../utils/rowBoxes';
import { requiredElement } from '../utils/required';
import { expectTapAreaBeside, tapBesideReaches } from '../utils/tapArea';
import { PHONE_STORY, withTouchScreen } from '../utils/touchScreen';
import { IReqoreIconName } from '../../types/icons';

import { ThemedSurfaceComparison } from '../utils/themedSurface';
const meta = {
  title: 'Form/Button',
  component: ReqoreButton,
  argTypes: {
    ...IconArg('icon', 'Icon'),
    ...IconArg('rightIcon', 'Right Icon'),
    ...SizeArg,
    ...RadiusSizeArg,
  },
  args: {
    icon: '24HoursFill',
    rightIcon: '24HoursFill',
  },
} as StoryMeta<typeof ReqoreButton>;

export default meta;
type Story = StoryObj<typeof meta>;

const Template: StoryFn<typeof ReqoreButton> = (buttonProps) => {
  return (
    <ReqoreControlGroup vertical gapSize='big'>
      <ReqoreControlGroup size={buttonProps.size} wrap>
        <ReqoreButton {...buttonProps} icon='BankFill' rightIcon={null} />
        <ReqoreButton {...buttonProps} />
        <ReqoreButton
          {...buttonProps}
          icon='BankFill'
          rightIcon={null}
          iconsAlign='center'
          style={{ width: '100px' }}
        />
        <ReqoreButton {...buttonProps} icon={null} rightIcon={null}>
          Just text
        </ReqoreButton>
        <ReqoreButton {...buttonProps} rightIcon={null}>
          With icon
        </ReqoreButton>
        <ReqoreButton {...buttonProps} wrap maxWidth='150px'>
          Default wrapped button with long text
        </ReqoreButton>
        <ReqoreButton {...buttonProps} disabled>
          Disabled
        </ReqoreButton>
        <ReqoreButton {...buttonProps} active tooltip='hello'>
          Active
        </ReqoreButton>
        <ReqoreButton {...buttonProps} minimal flat>
          Minimal
        </ReqoreButton>
        <ReqoreButton {...buttonProps} transparent flat>
          Transparent
        </ReqoreButton>

        <ReqoreButton {...buttonProps} icon={undefined} rightIcon={undefined} compact>
          Compact
        </ReqoreButton>
        <ReqoreButton
          {...buttonProps}
          compact
          icon='AirplayLine'
          rightIcon='Building3Fill'
          label='Compact'
        />
        <ReqoreButton {...buttonProps} readOnly onClick={alert}>
          Read only
        </ReqoreButton>
      </ReqoreControlGroup>
      <ReqoreControlGroup size={buttonProps.size} wrap>
        <ReqoreButton {...buttonProps} active flat={false} tooltip='hello'>
          Active Not Flat
        </ReqoreButton>
        <ReqoreButton {...buttonProps} flat={false}>
          Not Flat
        </ReqoreButton>
        <ReqoreButton
          {...buttonProps}
          minimal
          flat={false}
          iconColor='#38fdb2'
          leftIconColor='#33023c:lighten:3'
          rightIconColor='#0a487b:lighten:3'
        >
          Minimal not flat
        </ReqoreButton>
        <ReqoreButton {...buttonProps} transparent>
          Transparent not flat
        </ReqoreButton>
        <ReqoreButton {...buttonProps} readOnly onClick={alert} flat={false}>
          Read only not flat
        </ReqoreButton>
        <ReqoreButton {...buttonProps} disabled flat={false}>
          Disabled not flat
        </ReqoreButton>
        <ReqoreButton {...buttonProps} maxWidth='150px'>
          Max Width Button
        </ReqoreButton>
      </ReqoreControlGroup>
      <ReqoreControlGroup fluid wrap>
        <ReqoreButton {...buttonProps} verticalPadding='tiny'>
          Vertical padding tiny
        </ReqoreButton>
        <ReqoreButton {...buttonProps} verticalPadding='small'>
          Vertical padding small
        </ReqoreButton>
        <ReqoreButton
          {...buttonProps}
          verticalPadding='normal'
          rightIcon={undefined}
          badge={{ align: 'right', label: 'R' }}
        >
          Vertical padding
        </ReqoreButton>
        <ReqoreButton {...buttonProps} verticalPadding='big'>
          Vertical padding big
        </ReqoreButton>
        <ReqoreButton
          {...buttonProps}
          verticalPadding='huge'
          badge={10}
          description='This is a description'
        >
          Vertical padding huge
        </ReqoreButton>
      </ReqoreControlGroup>
      <ReqoreControlGroup fluid wrap>
        <ReqoreButton
          {...buttonProps}
          fluid
          badge={[
            1,
            { label: 'in da middle', align: 'center' },
            { label: 'right align', align: 'right' },
            2,
          ]}
        >
          Positioned badges
        </ReqoreButton>
        <ReqoreButton
          {...buttonProps}
          fluid
          badge={[1, { label: 'right align', align: 'right' }, 2]}
        >
          Positioned badges
        </ReqoreButton>
      </ReqoreControlGroup>

      <ReqoreControlGroup fluid wrap>
        <ReqoreButton {...buttonProps} fluid textAlign='center'>
          Fluid button with centered text
        </ReqoreButton>
      </ReqoreControlGroup>
      <ReqoreControlGroup fluid wrap>
        <ReqoreButton {...buttonProps} fluid textAlign='center' iconsAlign='center' badge='badge'>
          Fluid button with centered text & icons
        </ReqoreButton>
        <ReqoreButton
          {...buttonProps}
          rightIcon={null}
          fluid
          textAlign='center'
          iconsAlign='center'
          badge={[{ label: 'test', align: 'right' }, 2]}
        >
          Fluid button with centered text & icons
        </ReqoreButton>
        <ReqoreButton {...buttonProps} icon={null} fluid textAlign='center' iconsAlign='center'>
          Fluid button with centered text & icons
        </ReqoreButton>
      </ReqoreControlGroup>
      <ReqoreControlGroup fluid wrap>
        <ReqoreButton {...buttonProps}>Left text</ReqoreButton>
        <ReqoreButton
          {...buttonProps}
          icon={undefined}
          rightIcon={undefined}
          textAlign='center'
          maxWidth='250px'
          badge='10'
          wrap
          description='I am a button with a center aligned text and description'
        >
          Center
        </ReqoreButton>
        <ReqoreButton
          {...buttonProps}
          textAlign='center'
          maxWidth='200px'
          badge="I'm a badge, baby"
          wrap
          description='I am a button with a center aligned text and description'
        >
          Center text with a longer text
        </ReqoreButton>
        <ReqoreButton
          {...buttonProps}
          textAlign='right'
          badge="I'm a badge"
          description='I am a button with a right aligned text and description'
        >
          Right text
        </ReqoreButton>
      </ReqoreControlGroup>
      <ReqoreControlGroup wrap>
        <ReqoreButton
          {...buttonProps}
          leftIconProps={{ rotation: 180 }}
          rightIconProps={{ rotation: 270 }}
          description='This is a very interesting description for a button, I like it very much'
          iconColor='#38fdb2'
        >
          With Default Description
        </ReqoreButton>
        <ReqoreButton
          {...buttonProps}
          minimal
          description='This is a very interesting description for a button, I like it very much'
        >
          Minimal With Description
        </ReqoreButton>
        <ReqoreButton
          {...buttonProps}
          description='This is a very interesting description for a button, I like it very much'
          icon={undefined}
          rightIcon={undefined}
        >
          With No Icons
        </ReqoreButton>
        <ReqoreButton
          {...buttonProps}
          description='This is a very interesting description for a button, I like it very much'
          maxWidth='200px'
          badge={{
            color: '#00fafd',
            labelKey: 'Cool',
            label: 1234,
            actions: [{ icon: 'ShuffleLine', onClick: noop }],
          }}
        >
          With description and max width
        </ReqoreButton>
        <ReqoreButton
          {...buttonProps}
          transparent
          description='This is a very interesting description for a button, I like it very much'
          maxWidth='200px'
          labelEffect={{
            gradient: { colors: { 0: '#00fafd', 130: '#eb0e8c' }, direction: 'to right bottom' },
          }}
          descriptionEffect={{
            gradient: { colors: { 0: '#fd7600', 90: '#c997ff' }, type: 'radial' },
          }}
          effect={{
            gradient: {
              colors: { 0: '#be00fd', 130: '#e70eeb' },
              direction: 'to left bottom',
              animate: 'hover',
            },
          }}
          badge={{
            effect: {
              gradient: { colors: { 0: '#00fafd', 130: '#eb0e8c' }, direction: 'to right bottom' },
              uppercase: true,
            },
            labelKey: 'Cool',
            label: 1234,
            actions: [{ icon: 'ShuffleLine', onClick: noop }],
          }}
          wrap
        >
          With description and max width, wrapped
        </ReqoreButton>
        <ReqoreButton
          {...buttonProps}
          description='This is a very interesting description for a button, I like it very much'
          wrap
        />
      </ReqoreControlGroup>
      <ReqoreControlGroup wrap>
        <ReqoreButton {...buttonProps} readOnly badge={10} onClick={alert}>
          Read only with badge
        </ReqoreButton>
        <ReqoreButton
          {...buttonProps}
          transparent
          badge={20}
          onClick={alert}
          effect={{
            gradient: { colors: { 90: '#ffe69c', 0: '#ff7818' }, type: 'radial' },
          }}
          labelEffect={{
            gradient: { colors: { 0: '#ffe69c', 90: '#ff7818' }, type: 'radial' },
          }}
        >
          Transparent with badge
        </ReqoreButton>
        <ReqoreButton
          {...buttonProps}
          badge={[
            20,
            {
              effect: {
                gradient: {
                  colors: { 0: 'danger', 100: 'danger:darken:1:0.1' },
                  direction: 'to right bottom',
                },
              },
              icon: 'BluetoothLine',
              labelKey: 'Cool',
              label: 1234,
              actions: [
                { icon: 'Repeat2Line', onClick: noop },
                { icon: 'ShuffleLine', onClick: noop },
              ],
            },
          ]}
          onClick={alert}
        >
          With multiple badges
        </ReqoreButton>
        <ReqoreButton
          {...buttonProps}
          badge={{
            effect: {
              gradient: { colors: { 0: '#00fafd', 100: '#eb0e8c' }, direction: 'to right bottom' },
            },
            labelKey: 'Cool',
            label: 1234,
            actions: [{ icon: 'ShuffleLine', onClick: noop }],
          }}
          onClick={alert}
        >
          With modified Badge
        </ReqoreButton>
      </ReqoreControlGroup>
    </ReqoreControlGroup>
  );
};

export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Button in its default configuration.',
      },
    },
  },
  render: Template,
};

export const Info: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Button with intent="info".',
      },
    },
  },
  render: Template,

  args: {
    intent: 'info',
  },
};

export const Success: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Button with intent="success".',
      },
    },
  },
  render: Template,

  args: {
    intent: 'success',
  },
};

export const Warning: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Button with intent="warning".',
      },
    },
  },
  render: Template,

  args: {
    intent: 'warning',
  },
};

export const Pending: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Button with intent="pending".',
      },
    },
  },
  render: Template,

  args: {
    intent: 'pending',
  },
};

export const Danger: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Button with intent="danger".',
      },
    },
  },
  render: Template,

  args: {
    intent: 'danger',
  },
};

export const Muted: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Button with intent="muted".',
      },
    },
  },
  render: Template,

  args: {
    intent: 'muted',
  },
};

export const Black: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Button with intent="black".',
      },
    },
  },
  render: Template,

  args: {
    intent: 'black',
  },
};

export const White: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Button with intent="white".',
      },
    },
  },
  render: Template,

  args: {
    intent: 'white',
  },
};

export const CustomIntent: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Button with a custom intent registered on the theme.',
      },
    },
  },
  render: Template,

  args: {
    otherThemeOptions: {
      intents: {
        custom3: '#5a025a',
      },
    },
    intent: 'custom3',
  },
};

export const Effect: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Button with a gradient/typography effect applied.',
      },
    },
  },
  render: Template,

  args: {
    effect: {
      gradient: {
        direction: 'to right bottom',
        colors: { 0: '#33023c', 100: '#0a487b' },
        animate: 'active',
      },
      spaced: 2,
      uppercase: true,
      weight: 'thick',
      textSize: 'small',
    },
  },
};

export const GlobalEffect: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Button with an effect set globally on the theme.',
      },
    },
  },
  render: Template,

  args: {
    otherThemeOptions: {
      buttons: {
        effect: {
          gradient: {
            colors: 'info:darken:2:1',
            animate: 'active',
          },
        },
      },
    },
  },
};

export const GlobalCompact: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Button with the compact variant enabled globally on the theme.',
      },
    },
  },
  render: Template,

  args: {
    otherThemeOptions: {
      buttons: {
        compact: true,
      },
    },
  },
};

export const Pill: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Button in its pill shape.',
      },
    },
  },
  render: Template,

  args: {
    pill: true,
  },
};

export const Loading: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Button in its loading state.',
      },
    },
  },
  render: Template,

  args: {
    loading: true,
  },
};

export const Raised: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Button with the raised effect.',
      },
    },
  },
  args: {
    label: 'Raised button',
    flat: true,
    raised: true,
  },
};

export const MinimalRaised: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Button in the minimal + raised variant.',
      },
    },
  },
  render: () => (
    <div style={{ display: 'flex', flexFlow: 'column', gap: 16 }}>
      <ReqoreControlGroup>
        <ReqoreButton minimal flat raised label='Minimal raised' icon='24HoursFill' />
        <ReqoreButton minimal flat raised intent='info' label='Info' icon='InformationLine' />
        <ReqoreButton minimal flat raised intent='success' label='Success' icon='CheckLine' />
        <ReqoreButton minimal flat raised intent='warning' label='Warning' icon='AlertLine' />
        <ReqoreButton minimal flat raised intent='danger' label='Danger' icon='ErrorWarningLine' />
      </ReqoreControlGroup>

      <ReqoreControlGroup>
        <ReqoreButton minimal flat raised size='tiny' label='Tiny' icon='24HoursFill' />
        <ReqoreButton minimal flat raised size='small' label='Small' icon='24HoursFill' />
        <ReqoreButton minimal flat raised size='normal' label='Normal' icon='24HoursFill' />
        <ReqoreButton minimal flat raised size='big' label='Big' icon='24HoursFill' />
        <ReqoreButton minimal flat raised size='huge' label='Huge' icon='24HoursFill' />
      </ReqoreControlGroup>

      <ReqoreControlGroup>
        <ReqoreButton minimal flat raised label='With badge' icon='24HoursFill' badge={3} />
        <ReqoreButton
          minimal
          flat
          raised
          label='Right icon'
          icon='24HoursFill'
          rightIcon='ArrowRightLine'
        />
        <ReqoreButton minimal flat raised icon='24HoursFill' tooltip='Icon-only minimal raised' />
        <ReqoreButton minimal flat raised label='Disabled' icon='24HoursFill' disabled />
        <ReqoreButton minimal flat raised label='Active' icon='24HoursFill' active />
      </ReqoreControlGroup>

      <ReqoreControlGroup>
        <ReqoreButton flat raised label='flat + raised (non-minimal)' icon='24HoursFill' />
        <ReqoreButton
          flat
          raised
          intent='info'
          label='Solid info raised'
          icon='InformationLine'
        />
        <ReqoreButton minimal flat raised={false} label='Minimal, raised={false}' icon='24HoursFill' />
      </ReqoreControlGroup>
    </div>
  ),
};

export const RadiusSize: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Button at every radius size to show the border-radius scale.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup wrap>
      {ALL_SIZES.map((rs) => (
        <ReqoreButton key={rs} size='normal' radiusSize={rs} icon='RadarLine'>
          radiusSize={rs}
        </ReqoreButton>
      ))}
    </ReqoreControlGroup>
  ),
};

export const Shortcut: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Button with a keyboard shortcut wired in.',
      },
    },
  },
  render: () => {
    const [count, setCount] = useState(0);

    return (
      <ReqoreControlGroup vertical>
        <ReqoreMessage intent='info'>Pressed {count} time(s)</ReqoreMessage>
        <ReqoreVerticalSpacer height={10} />
        <ReqoreControlGroup wrap>
          <ReqoreButton
            icon='SearchLine'
            shortcut='mod+k'
            badge={3}
            onClick={() => setCount((c) => c + 1)}
            className='shortcut-button'
          >
            Search
          </ReqoreButton>
          <ReqoreButton icon='Save3Line' shortcut='mod+s' intent='success'>
            Save
          </ReqoreButton>
          <ReqoreButton icon='DeleteBinLine' shortcut='mod+shift+backspace' intent='danger'>
            Delete
          </ReqoreButton>
          <ReqoreButton icon='SettingsLine' shortcut='mod+,' shortcutHint={false}>
            Settings (hidden hint)
          </ReqoreButton>
        </ReqoreControlGroup>
      </ReqoreControlGroup>
    );
  },
  play: async ({ canvasElement }) => {
    // The hint badge renders next to the button label
    await expect(
      canvasElement.querySelector('.shortcut-button .reqore-keyboard-shortcut')
    ).toBeTruthy();

    // `mod` is ⌘ on macOS and Ctrl elsewhere; press both so it matches on any
    // platform (react-hotkeys-hook only checks the platform-appropriate one).
    fireEvent.keyDown(document, { key: 'k', code: 'KeyK', metaKey: true, ctrlKey: true });

    // waitFor the click handler's state update to flush before asserting
    await _testsWaitForText('Pressed 1 time(s)');
  },
};

export const Indicator: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Button with an indicator badge.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical gapSize='big'>
      <ReqoreControlGroup wrap>
        <ReqoreButton icon='NotificationLine' indicator>
          Default (danger)
        </ReqoreButton>
        <ReqoreButton icon='NotificationLine' indicator={{ intent: 'info' }}>
          Info
        </ReqoreButton>
        <ReqoreButton icon='NotificationLine' indicator={{ intent: 'success' }}>
          Success
        </ReqoreButton>
        <ReqoreButton icon='NotificationLine' indicator={{ intent: 'warning' }}>
          Warning
        </ReqoreButton>
        <ReqoreButton icon='NotificationLine' indicator={{ color: '#a24bff' }}>
          Custom color
        </ReqoreButton>
      </ReqoreControlGroup>

      <ReqoreControlGroup wrap>
        <ReqoreButton icon='NotificationLine' indicator={{ intent: 'danger', pulse: true }}>
          Pulsing danger
        </ReqoreButton>
        <ReqoreButton icon='NotificationLine' indicator={{ intent: 'success', pulse: true }}>
          Pulsing success
        </ReqoreButton>
        <ReqoreButton icon='NotificationLine' minimal indicator={{ intent: 'info', pulse: true }}>
          Pulsing minimal
        </ReqoreButton>
      </ReqoreControlGroup>

      <ReqoreControlGroup wrap>
        <ReqoreButton icon='NotificationLine' indicator={{ position: 'top-right', pulse: true }}>
          Top right
        </ReqoreButton>
        <ReqoreButton icon='NotificationLine' indicator={{ position: 'top-left', pulse: true }}>
          Top left
        </ReqoreButton>
        <ReqoreButton icon='NotificationLine' indicator={{ position: 'bottom-right', pulse: true }}>
          Bottom right
        </ReqoreButton>
        <ReqoreButton icon='NotificationLine' indicator={{ position: 'bottom-left', pulse: true }}>
          Bottom left
        </ReqoreButton>
      </ReqoreControlGroup>

      <ReqoreControlGroup wrap verticalAlign='center'>
        {ALL_SIZES.map((size) => (
          <ReqoreButton
            key={size}
            size={size}
            icon='NotificationLine'
            indicator={{ intent: 'danger', pulse: true }}
          >
            {size}
          </ReqoreButton>
        ))}
      </ReqoreControlGroup>
    </ReqoreControlGroup>
  ),
};

export const MultipleGradients: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Button with layered gradient effects.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup wrap>
      <ReqoreButton
        size='big'
        radiusSize='big'
        icon='ArrowRightLine'
        iconsAlign='center'
        effect={{
          gradient: [
            {
              type: 'radial',
              shape: 'ellipse',
              direction: 'at 0% 50%',
              colors: {
                0: '#ffffff:darken:1:0.4',
                65: '#ffffff:darken:1:0',
                100: '#ffffff:darken:1:0',
              },
            },
            {
              type: 'linear',
              direction: 'to right',
              colors: { 0: '#0066ff', 100: '#ff3da6' },
              animate: 'hover',
            },
          ],
          spaced: 1,
          weight: 'bold',
        }}
      >
        Layered button
      </ReqoreButton>
    </ReqoreControlGroup>
  ),
};

/**
 * `square` — chip mode. The button becomes a fixed-size square (width =
 * height) with no horizontal padding, so single-character or icon-only
 * content sits centred inside a rigid slot. Ideal for grids of uniform
 * toggle chips like day-of-week pickers (M T W T F S S) where every
 * chip must occupy the same width regardless of content.
 *
 * Composes with `size`, `intent`, `active`, `flat`, `minimal`, `raised`,
 * `customTheme`, `icon`, etc. Overrides `fluid`, `grow`, `shrink`, and
 * any inline width so the grid stays rigid.
 */
export const Square: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Button in square (chip) mode — a fixed-size slot with no horizontal padding.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical gapSize='big'>
      <ReqoreControlGroup wrap gapSize='small' verticalAlign='center'>
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((letter, i) => (
          <ReqoreButton
            key={`${letter}-${i}`}
            size='small'
            minimal
            flat
            square
            active={i < 5}
            intent={i < 5 ? 'info' : undefined}
          >
            {letter}
          </ReqoreButton>
        ))}
      </ReqoreControlGroup>

      <ReqoreControlGroup wrap gapSize='small' verticalAlign='center'>
        {ALL_SIZES.map((size) => (
          <ReqoreButton key={size} size={size} icon='PencilLine' square />
        ))}
      </ReqoreControlGroup>

      <ReqoreControlGroup wrap gapSize='small' verticalAlign='center'>
        <ReqoreButton size='small' square intent='danger' icon='DeleteBinLine' />
        <ReqoreButton size='small' square intent='success' icon='CheckLine' />
        <ReqoreButton size='small' square intent='warning' icon='AlarmWarningLine' />
        <ReqoreButton size='small' square intent='info' icon='InformationLine' />
        <ReqoreButton size='small' square intent='muted' icon='PauseLine' />
      </ReqoreControlGroup>

      <ReqoreControlGroup wrap gapSize='small' verticalAlign='center'>
        {ALL_SIZES.map((size) => (
          <ReqoreButton
            key={size}
            size={size}
            square
            raised
            flat
            active
            intent='info'
          >
            {size[0].toUpperCase()}
          </ReqoreButton>
        ))}
      </ReqoreControlGroup>
    </ReqoreControlGroup>
  ),
  play: async ({ canvasElement }) => {
    // The active-day chips (first 5) all render at 32×32 regardless of
    // the letter width — the point of the prop.
    const chips = canvasElement.querySelectorAll('button.reqore-button');
    if (chips.length === 0) throw new Error('no square buttons found');
    const firstRow = Array.from(chips).slice(0, 7) as HTMLButtonElement[];
    const widths = new Set(firstRow.map((c) => Math.round(c.getBoundingClientRect().width)));
    // Every day chip is the same width (M, T, W, T, F, S, S) even
    // though the letters have different intrinsic widths.
    await expect(widths.size).toBe(1);
    // Width equals the size='small' side length (SIZE_TO_PX.small = 32).
    await expect([...widths][0]).toBe(32);

    // Regression guard: without horizontal padding, unset `textAlign`
    // defaults to 'left' and the letter sticks to the far left of the
    // 32-px box. `square` must implicitly default `textAlign` to
    // 'center' so single-character / icon-only content sits in the
    // middle of the chip. Verified by checking that the visible letter
    // is roughly horizontally centred inside its button (within ±4px
    // of the button's midpoint).
    for (const chip of firstRow) {
      const label = chip.querySelector('.reqore-button-text-content');
      if (!label) continue;
      const chipBox = chip.getBoundingClientRect();
      const labelBox = (label as HTMLElement).getBoundingClientRect();
      const chipMid = chipBox.left + chipBox.width / 2;
      const labelMid = labelBox.left + labelBox.width / 2;
      await expect(Math.abs(labelMid - chipMid)).toBeLessThan(4);
    }
  },
};

/* -------------------------------------------------------------------------------------------
 * Form attributes and links.
 * ----------------------------------------------------------------------------------------- */

const TermsForm = () => (
  <StoryForm>
    <ReqoreControlGroup wrap>
      <ReqoreButton type='submit' name='accept' value='Accept' intent='success' icon='CheckLine'>
        Accept
      </ReqoreButton>
      <ReqoreButton type='submit' name='cancel' value='Decline' icon='CloseLine'>
        Decline
      </ReqoreButton>
      <ReqoreButton type='button' icon='FileTextLine' className='story-read-terms'>
        Read the terms
      </ReqoreButton>
    </ReqoreControlGroup>
  </StoryForm>
);

const buttonByText = (text: string) =>
  Array.from(document.querySelectorAll('.reqore-button')).find(
    (button) => button.querySelector('.reqore-button-text-content')?.textContent === text
  ) as HTMLButtonElement & HTMLAnchorElement;

export const FormAttributes: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders a terms form with two named submit buttons and a `type="button"` one. "Read the terms" does not submit the form; "Decline" does, and the form posts the pressed button\'s name and value (`cancel=Decline`).',
      },
    },
  },
  render: TermsForm,
  play: async () => {
    const decline = await waitFor(() => {
      expect(buttonByText('Decline')).toBeTruthy();
      return buttonByText('Decline');
    });

    expect(decline.type).toBe('submit');
    expect(decline.name).toBe('cancel');
    expect(decline.value).toBe('Decline');
    expect(buttonByText('Read the terms').type).toBe('button');

    await userEvent.click(buttonByText('Read the terms'));
    expect(storyFormText('submitted')).toBeUndefined();

    await userEvent.click(decline);
    await waitFor(() => expect(storyFormText('submitted')).toBe('cancel=Decline'));
  },
};

export const AsLink: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders buttons given an `href`: each is a real link (`<a href>`, so it can be middle-clicked or opened in a new tab) that looks exactly like a button, with no link underline. The last one is disabled: dimmed, with no `href` to follow and `aria-disabled` set.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical fluid={false}>
      <ReqoreButton href='#sign-in-google' icon='GoogleFill' className='story-link'>
        Sign in with Google
      </ReqoreButton>
      <ReqoreButton
        href='#sign-in-github'
        target='_blank'
        rel='noopener noreferrer'
        icon='GithubFill'
        intent='info'
        className='story-link'
      >
        Sign in with GitHub
      </ReqoreButton>
      <ReqoreButton href='#sign-in-facebook' icon='FacebookFill' disabled className='story-link'>
        Sign in with Facebook
      </ReqoreButton>
    </ReqoreControlGroup>
  ),
  play: async () => {
    const links = await waitFor(() => {
      const found = Array.from(document.querySelectorAll('.story-link')) as HTMLAnchorElement[];
      expect(found.length).toBe(3);
      return found;
    });

    expect(links.map((link) => link.tagName)).toEqual(['A', 'A', 'A']);
    expect(links[0].getAttribute('href')).toBe('#sign-in-google');
    expect(links[1].target).toBe('_blank');
    expect(links[1].rel).toBe('noopener noreferrer');
    expect(getComputedStyle(links[0]).textDecorationLine).toBe('none');

    expect(links[2].hasAttribute('href')).toBe(false);
    expect(links[2].getAttribute('aria-disabled')).toBe('true');
    expect(getComputedStyle(links[2]).pointerEvents).toBe('none');
  },
};

/** A router's link, as a host gives one to a button's `as`: an `<a>` of its own making. */
const StoryRouterLink = forwardRef<
  HTMLAnchorElement,
  React.AnchorHTMLAttributes<HTMLAnchorElement>
>((props, ref) => <a ref={ref} {...props} />);

/** A box drawn outside the app's layout, as a popover's is: the browser's link style applies. */
const StoryOutsideTheLayout = styled.div`
  position: fixed;
  top: 20px;
  left: 20px;
  padding: 12px;
  border: 1px dashed #777;

  /* as the box a popover opens in sizes what it holds */
  * {
    box-sizing: border-box;
  }
`;

export const LinksAreNeverUnderlined: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Renders three buttons drawn as links in a box outside the app's layout, as a menu in a popover is, where the browser underlines links: one given an `href`, and one drawn by a router's link component given as `as`. Neither is underlined. The third asks for an underline with `effect.underline` and draws it.",
      },
    },
  },
  render: () =>
    createPortal(
      <StoryOutsideTheLayout>
        <ReqoreControlGroup vertical fluid={false}>
          <ReqoreButton href='#orders' icon='FileListLine' className='story-page-link'>
            Orders
          </ReqoreButton>
          <ReqoreButton
            as={StoryRouterLink}
            href='#invoices'
            icon='BillLine'
            className='story-page-link'
          >
            Invoices
          </ReqoreButton>
          <ReqoreButton
            href='#terms'
            icon='FileTextLine'
            effect={{ underline: true }}
            className='story-page-link'
          >
            Terms
          </ReqoreButton>
        </ReqoreControlGroup>
      </StoryOutsideTheLayout>,
      document.body
    ),
  play: async () => {
    const links = await waitFor(() => {
      const found = Array.from(document.querySelectorAll<HTMLElement>('.story-page-link'));
      expect(found).toHaveLength(3);
      return found;
    });

    expect(links.map((link) => link.tagName)).toEqual(['A', 'A', 'A']);
    expect(links.map((link) => getComputedStyle(link).textDecorationLine)).toEqual([
      'none',
      'none',
      'underline',
    ]);
  },
};

export const KeepsTheAppsThemeInAThemedCardStack: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Renders a button on its own, and a 360px card stack with a theme of its own (purple), which its cards and what they hold take, holding a card with two buttons, one under the other: the first takes the stack's theme, the second keeps the app's (`inheritCustomTheme={false}`) and is drawn as the one on its own.",
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical fluid={false}>
      <ReqoreButton className='story-outside'>On its own</ReqoreButton>
      <div style={{ width: 360, maxWidth: '100%' }}>
        <ReqoreCardStack itemNames={['Billing']} customTheme={{ main: '#6b2a8a' }}>
          <ReqorePanel label='Billing' padded>
            <ReqoreControlGroup vertical>
              <ReqoreButton className='story-inherits'>Takes the stack's theme</ReqoreButton>
              <ReqoreButton className='story-apart' inheritCustomTheme={false}>
                Keeps the app's theme
              </ReqoreButton>
            </ReqoreControlGroup>
          </ReqorePanel>
        </ReqoreCardStack>
      </div>
    </ReqoreControlGroup>
  ),
  play: async ({ canvasElement }) => {
    const fill = (selector: string) =>
      getComputedStyle(requiredElement(selector, selector, canvasElement)).backgroundColor;

    await waitFor(() => expect(canvasElement.querySelector('.story-apart')).toBeTruthy());
    expect(fill('.story-inherits')).not.toBe(fill('.story-outside'));
    expect(fill('.story-apart')).toBe(fill('.story-outside'));
  },
};

export const FormAttributesMobile: Story = {
  parameters: {
    viewport: { defaultViewport: 'mobile1' },
    qlip: { viewport: { width: 380, height: 700 } },
    docs: {
      description: {
        story:
          'Renders the terms form on a phone-width screen (380px): the three buttons wrap inside the screen, and tapping "Accept" submits the form with `accept=Accept`.',
      },
    },
  },
  render: TermsForm,
  play: async () => {
    const accept = await waitFor(() => {
      expect(buttonByText('Accept')).toBeTruthy();
      return buttonByText('Accept');
    });

    await userEvent.click(accept);
    await waitFor(() => expect(storyFormText('submitted')).toBe('accept=Accept'));

    const form = document.querySelector('.story-form') as HTMLElement;
    expect(form.scrollWidth).toBeLessThanOrEqual(form.clientWidth + 1);
  },
};

/** What a select's button says once a step of a path is picked: the step and what it is. */
const PICKED_STEP = {
  icon: 'DatabaseLine',
  rightIcon: 'ArrowDownSLine',
  label: 'storedb',
  description:
    'The sample orders datasource: workflow, service and job state, and every order with its data',
} as const;

/**
 * Buttons that are `fixed` (they do not stretch), as a picker draws them: one alone, one in a group of its own in a
 * wrapped row, a short one, and one with its own `maxWidth`.
 */
const FixedButtons = () => (
  <>
    <ReqoreButton fixed {...PICKED_STEP} className='fixed-alone' />
    <ReqoreVerticalSpacer height={10} />
    <ReqoreControlGroup fluid wrap>
      <ReqoreControlGroup fluid={false}>
        <ReqoreButton fixed {...PICKED_STEP} className='fixed-in-a-step' />
      </ReqoreControlGroup>
    </ReqoreControlGroup>
    <ReqoreVerticalSpacer height={10} />
    <ReqoreControlGroup>
      <ReqoreButton fixed icon='CheckLine' label='Apply' className='fixed-short' />
      <ReqoreButton fixed maxWidth='200px' {...PICKED_STEP} className='fixed-own-max-width' />
    </ReqoreControlGroup>
  </>
);

/**
 * Every control in `container` is inside it and every word it says is whole; a fixed button that says more than
 * a row holds is as wide as the container, its description on as many lines as it takes; a short one keeps its own
 * width, and one with its own `maxWidth` keeps that.
 */
const expectFixedButtonsInside = async (container: HTMLElement) => {
  await expectControlsInside(container);
  await expectWordsWhole(container);
  const width = container.getBoundingClientRect().width;
  const widthOf = (className: string) =>
    (container.querySelector(`.${className}`) as HTMLElement).getBoundingClientRect().width;
  expect(Math.abs(widthOf('fixed-alone') - width)).toBeLessThanOrEqual(0.5);
  expect(Math.abs(widthOf('fixed-in-a-step') - width)).toBeLessThanOrEqual(0.5);
  expect(widthOf('fixed-short')).toBeLessThan(width / 2);
  expect(widthOf('fixed-own-max-width')).toBeLessThanOrEqual(200.5);
  for (const description of Array.from(
    container.querySelectorAll<HTMLElement>('.reqore-button-description')
  )) {
    expect(description.scrollWidth).toBeLessThanOrEqual(description.clientWidth);
  }
};

export const FixedButtonStaysInsideItsContainer: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Renders fixed buttons (they do not stretch) in a 346px card: a picked step, storedb with its description, alone and in a group of its own in a wrapped row; a short Apply; and the step with its own maxWidth of 200px. Neither long one is wider than the card: each is the card's width, its description on as many lines as it takes. Apply keeps its own width, and the 200px one its own limit.",
      },
    },
  },
  render: () => (
    <StoryRowBox className='fixed-buttons-box' width={346} caption='A 346px card'>
      <FixedButtons />
    </StoryRowBox>
  ),
  play: async ({ canvasElement }) => {
    await expectFixedButtonsInside(
      canvasElement.querySelector<HTMLElement>('.fixed-buttons-box .story-row-box-frame')!
    );
  },
};

export const FixedButtonStaysInsideItsContainerOnAPhone: Story = {
  tags: ['touch'],
  globals: PHONE_STORY.globals,
  parameters: {
    ...PHONE_STORY.parameters,
    docs: {
      description: {
        story:
          'The same fixed buttons on a phone (390px): the picked step, alone and in a group of its own, is as wide as the screen leaves it, its description on as many lines as it takes; Apply and the 200px one keep their own widths.',
      },
    },
  },
  render: () => (
    <div className='fixed-buttons-page'>
      <FixedButtons />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expectFixedButtonsInside(
      canvasElement.querySelector<HTMLElement>('.fixed-buttons-page')!
    );
  },
};

const ALIGNMENTS = ['top', 'middle', 'bottom'] as const;

export const VerticalContentAlign: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders a button with a description beside three icon buttons in a `fill` group, so the three are stretched to its height. Each puts its icon where its `verticalContentAlign` says: at the top, in the middle (the default) and at the bottom.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup fill className='vertical-content-align-group'>
      <ReqoreButton icon='FileLine' description='Two lines tall, so its neighbours are too'>
        A button with a description
      </ReqoreButton>
      {ALIGNMENTS.map((align) => (
        <ReqoreButton
          key={align}
          icon='AddLine'
          fixed
          verticalContentAlign={align}
          className={`vertical-content-align-${align}`}
          aria-label={align}
        />
      ))}
    </ReqoreControlGroup>
  ),
  play: async ({ canvasElement }) => {
    const group = canvasElement.querySelector<HTMLElement>('.vertical-content-align-group')!;
    const [top, middle, bottom] = ALIGNMENTS.map((align) => {
      const button = group.querySelector<HTMLElement>(`.vertical-content-align-${align}`)!;
      const box = button.getBoundingClientRect();
      const icon = button.querySelector('.reqore-icon')!.getBoundingClientRect();
      return { above: icon.top - box.top, below: box.bottom - icon.bottom };
    });
    // the top one's icon is nearer its top edge, the bottom one's nearer its bottom edge, the middle one's centred
    await expect(top.above).toBeLessThan(top.below);
    await expect(bottom.below).toBeLessThan(bottom.above);
    await expect(Math.abs(middle.above - middle.below)).toBeLessThanOrEqual(2);
  },
};

export const ThemedPanelSurface: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders buttons on the default and on the themed surface: a plain button takes `theme.buttons.main`, an intent and a customTheme still win, and a minimal button on a near-neutral customTheme (#141417) keeps readable grey text instead of a saturated tint.',
      },
    },
  },
  render: () => (
    <ThemedSurfaceComparison>
      <ReqoreControlGroup wrap>
        <ReqoreButton icon='AddLine'>Plain</ReqoreButton>
        <ReqoreButton intent='danger' icon='DeleteBinLine'>
          Danger
        </ReqoreButton>
        <ReqoreButton customTheme={{ main: '#1e2a3a' }}>customTheme</ReqoreButton>
        <ReqoreButton customTheme={{ main: '#141417' }} minimal flat icon='DashboardLine'>
          Minimal on a near-neutral surface
        </ReqoreButton>
      </ReqoreControlGroup>
    </ThemedSurfaceComparison>
  ),
};

const CHOICES: {
  label: string;
  description: string;
  recommended?: boolean;
  animated?: boolean;
}[] = [
  {
    label: 'Restart the service',
    description: 'Stops it, waits for the requests it is serving, then starts it again.',
    recommended: true,
    // one label drawn once, not animated, so both ways of drawing it are measured
    animated: false,
  },
  {
    label: 'Restart the service and clear what it has cached, so the next requests read fresh data',
    description: 'Slower to come back: the first requests rebuild what the cache held.',
    recommended: true,
  },
  {
    label: 'Leave it running',
    description: 'Nothing changes, and the error may come back.',
  },
];

/** The choices, each led by its number: an icon, or (`keyed`) the key that picks it. */
const Choices = ({ keyed = false }: { keyed?: boolean }) => (
  <ReqoreControlGroup vertical fluid>
    {CHOICES.map((choice, index) => (
      <ReqoreButton
        key={choice.label}
        className='story-choice'
        wrap
        fluid
        textAlign='left'
        icon={keyed ? undefined : (`Number${index + 1}` as IReqoreIconName)}
        leading={keyed ? <ReqoreKeyboardShortcut shortcut={String(index + 1)} /> : undefined}
        description={choice.description}
        badge={
          choice.recommended
            ? { label: keyed ? 'Suggested' : 'Recommended', intent: 'success' }
            : undefined
        }
        badgeBesideLabel
        // a leading node puts the description at the label of itself
        descriptionUnderLabel={keyed ? undefined : true}
        animated={choice.animated}
      >
        {choice.label}
      </ReqoreButton>
    ))}
  </ReqoreControlGroup>
);

/** The lines of what an element holds, top to bottom, as the page draws them. */
const linesOf = (element: Element) => {
  const range = document.createRange();
  range.selectNodeContents(element);
  return Array.from(range.getClientRects()).filter((rect) => rect.width > 0);
};

/** The key that leads an answer has its middle on the middle of the label's first line (within 1px). */
const expectKeyOnTheFirstLine = async (key: Element, firstLine: DOMRect) => {
  const box = key.getBoundingClientRect();
  await expect(box.right).toBeLessThan(firstLine.left);
  await expect(
    Math.abs((box.top + box.bottom) / 2 - (firstLine.top + firstLine.bottom) / 2)
  ).toBeLessThanOrEqual(1);
};

/**
 * Every choice's badge is on its label's last line, beside the last word, unless that line has no
 * room left for it, and then it starts the next line where the label does; every description
 * starts where its label does.
 */
const expectChoicesByTheirLabel = async (
  root: HTMLElement,
  // in a box too narrow for any badge beside its label's last word, every badge starts a line
  { aBadgeBesideItsLabel = true }: { aBadgeBesideItsLabel?: boolean } = {}
) => {
  const choices = Array.from(root.querySelectorAll<HTMLElement>('.story-choice'));
  await expect(choices).toHaveLength(CHOICES.length);
  let besideALabel = 0;
  for (const choice of choices) {
    // the label as it is seen: the one copy, or the one at rest when the label animates
    const label = choice.querySelector(
      '.reqore-button-text-content:not(.reqore-active):not(.reqore-invisible)'
    )!;
    const lines = linesOf(label);
    const first = lines[0];
    const last = lines[lines.length - 1];
    const badge = choice.querySelector('.reqore-button-badge');
    if (badge) {
      const box = badge.getBoundingClientRect();
      const middle = (box.top + box.bottom) / 2;
      if (middle >= last.top && middle <= last.bottom) {
        besideALabel += 1;
        await expect(box.left).toBeGreaterThan(last.right);
        await expect(Math.abs(middle - (last.top + last.bottom) / 2)).toBeLessThanOrEqual(2);
      } else {
        // it went on only because the line had run out, and starts the next one at the label's edge
        const style = getComputedStyle(choice);
        const contentRight =
          choice.getBoundingClientRect().right -
          parseFloat(style.paddingRight) -
          parseFloat(style.borderRightWidth);
        // the room after the last word could not hold the badge and the gap before it
        const gap = choice.querySelector('.reqore-button-badge-beside-label')?.previousElementSibling;
        const gapWidth = gap?.getBoundingClientRect().width ?? 0;
        await expect(box.top).toBeGreaterThanOrEqual(last.bottom - 1);
        await expect(contentRight - last.right).toBeLessThan(gapWidth + box.width);
        await expect(Math.abs(box.left - first.left)).toBeLessThanOrEqual(1);
      }
    }
    const descriptionLines = linesOf(choice.querySelector('.reqore-button-description')!);
    const description = descriptionLines[0];
    await expect(Math.abs(description.left - first.left)).toBeLessThanOrEqual(1);
    // and ends inside the button: beside a key's room it takes what is left of the row, not all of it
    const choiceStyle = getComputedStyle(choice);
    const insideRight =
      choice.getBoundingClientRect().right -
      parseFloat(choiceStyle.paddingRight) -
      parseFloat(choiceStyle.borderRightWidth);
    for (const line of descriptionLines) {
      await expect(line.right).toBeLessThanOrEqual(insideRight + 0.5);
    }
    // a key that leads the choice comes before its label, on the label's first line
    const key = choice.querySelector('.reqore-button-leading .reqore-keyboard-shortcut');
    if (key) {
      await expectKeyOnTheFirstLine(key, first);
    }
  }
  if (aBadgeBesideItsLabel) {
    await expect(besideALabel).toBeGreaterThan(0);
  }
  // the long label wraps, so a description under a label of more than one line is checked too
  await expect(
    linesOf(choices[1].querySelector('.reqore-button-text-content:not(.reqore-active)')!).length
  ).toBeGreaterThan(1);
};

export const ChoicesKeepTheirBadgeAndDescriptionByTheLabel: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders three answer choices in a 560px panel, each a wrapping button with a number icon, a label and a description, the first two with a Recommended badge (`badgeBesideLabel`, `descriptionUnderLabel`; the first label is not animated, the others are). Each badge sits on its label line, after the last word, and goes on to the next line only when that line has no room left; each description starts where its label does, not under the number.',
      },
    },
  },
  render: () => (
    <StoryRowBox className='choices-box' width={560} caption='A 560px panel'>
      <Choices />
    </StoryRowBox>
  ),
  play: async ({ canvasElement }) => {
    await expectChoicesByTheirLabel(
      canvasElement.querySelector<HTMLElement>('.choices-box .story-row-box-frame')!
    );
  },
};

export const ChoicesKeepTheirBadgeAndDescriptionByTheLabelOnAPhone: Story = {
  tags: ['touch'],
  globals: PHONE_STORY.globals,
  parameters: {
    ...PHONE_STORY.parameters,
    docs: {
      description: {
        story:
          'The same three choices on a phone (390px): the long label takes more lines, each badge still follows its label on the line it ends, moving on only when that line has run out, and each description starts where its label does.',
      },
    },
  },
  render: () => (
    <div className='choices-page'>
      <Choices />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expectChoicesByTheirLabel(canvasElement.querySelector<HTMLElement>('.choices-page')!);
  },
};

export const AnswersLedByTheirKey: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders the same three choices in a 560px panel, each led by the key that picks it (`leading`, a keyboard key 1, 2 or 3) instead of a number icon, the first two with a Suggested badge. The key sits before the label, on its first line, each badge follows its label on the line it ends, and each description starts where its label does, not under the key.',
      },
    },
  },
  render: () => (
    <StoryRowBox className='keyed-choices-box' width={560} caption='A 560px panel'>
      <Choices keyed />
    </StoryRowBox>
  ),
  play: async ({ canvasElement }) => {
    const box = canvasElement.querySelector<HTMLElement>('.keyed-choices-box .story-row-box-frame')!;
    await expect(box.querySelectorAll('.reqore-button-leading')).toHaveLength(CHOICES.length);
    await expectChoicesByTheirLabel(box);
  },
};

export const AnswersLedByTheirKeyOnAPhone: Story = {
  tags: ['touch'],
  globals: PHONE_STORY.globals,
  parameters: {
    ...PHONE_STORY.parameters,
    docs: {
      description: {
        story:
          'The same keyed choices on a phone (390px): the long label takes more lines and its key stays on the first of them, each badge still follows its label on the line it ends, and each description starts where its label does.',
      },
    },
  },
  render: () => (
    <div className='keyed-choices-page'>
      <Choices keyed />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const page = canvasElement.querySelector<HTMLElement>('.keyed-choices-page')!;
    await expect(page.querySelectorAll('.reqore-button-leading')).toHaveLength(CHOICES.length);
    await expectChoicesByTheirLabel(page);
  },
};

export const KeyedAnswersInANarrowBox: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders the keyed choices in a 260px box, where each description takes several lines beside the room its key keeps and each Suggested badge starts the line under its label. Each key is on the first line of its label, whatever stands under it, and every line of every description ends inside its button.',
      },
    },
  },
  render: () => (
    <StoryRowBox className='narrow-keyed-choices-box' width={260} caption='A 260px box'>
      <Choices keyed />
    </StoryRowBox>
  ),
  play: async ({ canvasElement }) => {
    const box = await waitFor(() =>
      requiredElement('.narrow-keyed-choices-box .story-row-box-frame', 'the box', canvasElement)
    );
    await expect(box.querySelectorAll('.reqore-button-leading')).toHaveLength(CHOICES.length);
    // the descriptions are long enough here to fill their row
    for (const description of Array.from(
      box.querySelectorAll<HTMLElement>('.reqore-button-description')
    )) {
      await expect(linesOf(description).length).toBeGreaterThan(1);
    }
    await expectChoicesByTheirLabel(box, { aBadgeBesideItsLabel: false });
  },
};

/** One paragraph of a description that holds more than one: a line of its own, a step below. */
const StoryParagraph = styled.span`
  display: block;

  &:not(:first-child) {
    margin-top: 0.5em;
  }
`;

/** An answer to a question, as a chat's question bar draws it: two paragraphs under its label. */
const KeyedAnswerWithParagraphs = () => (
  <ReqoreButton
    className='story-paragraph-answer'
    wrap
    flat={false}
    textAlign='left'
    leading={<ReqoreKeyboardShortcut shortcut='1' />}
    badge={{ label: 'Suggested', intent: 'success' }}
    description={
      <>
        <StoryParagraph>
          The limit and the review hold decide which payments wait; this keeps the same-day release
          wherever the two agree.
        </StoryParagraph>
        <StoryParagraph>
          Same-day release then applies only to payments within the limit, and the rule
          releaseEveryPaymentWithinItsPayersLimitOnTheDayItArrives replaces the old one.
        </StoryParagraph>
      </>
    }
  >
    Release within the limit the same day; hold the rest
  </ReqoreButton>
);

export const AKeyedAnswerWithTwoParagraphsOnAPhone: Story = {
  tags: ['touch'],
  globals: PHONE_STORY.globals,
  parameters: {
    ...PHONE_STORY.parameters,
    docs: {
      description: {
        story:
          'Renders an answer led by its key on a phone (390px): a label of two lines with the key on the first and a Suggested badge under them, and a description of two paragraphs, one holding a long unbroken word. The description starts where the label does and every line of it, the long word broken where it must be, ends inside the button.',
      },
    },
  },
  render: () => (
    <div className='paragraph-answer-page'>
      <KeyedAnswerWithParagraphs />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const answer = await waitFor(() =>
      requiredElement('.story-paragraph-answer', 'the answer', canvasElement)
    );
    const style = getComputedStyle(answer);
    const box = answer.getBoundingClientRect();
    const insideRight =
      box.right - parseFloat(style.paddingRight) - parseFloat(style.borderRightWidth);
    const label = answer.querySelector(
      '.reqore-button-text-content:not(.reqore-active):not(.reqore-invisible)'
    )!;
    const labelLines = linesOf(label);
    const description = answer.querySelector('.reqore-button-description')!;
    const descriptionLines = linesOf(description);

    // the label and the description each take more than one line at this width
    await expect(labelLines.length).toBeGreaterThan(1);
    // the key is on the first of them, and the badge on a line of its own under the last
    const key = requiredElement('.reqore-button-leading .reqore-keyboard-shortcut', 'the key', answer);
    await expectKeyOnTheFirstLine(key, labelLines[0]);
    await expect(
      requiredElement('.reqore-button-badge', 'the badge', answer).getBoundingClientRect().top
    ).toBeGreaterThanOrEqual(labelLines[labelLines.length - 1].bottom - 1);
    await expect(descriptionLines.length).toBeGreaterThan(3);
    await expect(Math.abs(descriptionLines[0].left - labelLines[0].left)).toBeLessThanOrEqual(1);
    for (const line of [...labelLines, ...descriptionLines]) {
      await expect(line.right).toBeLessThanOrEqual(insideRight + 0.5);
    }
    // nothing it holds is wider than the button lets it be
    await expect(description.getBoundingClientRect().right).toBeLessThanOrEqual(insideRight + 0.5);
  },
};

const KEYED_LABELS = [
  { lines: 1, label: 'Wait' },
  { lines: 2, label: 'Restart the service and clear its cache' },
  { lines: 3, label: 'Restart the service, clear its cache and tell everyone who is waiting for it' },
];

export const AKeyStaysOnTheFirstLineOfItsLabel: Story = {
  parameters: {
    // Measured in the play; `Keyed Answers In A Narrow Box` pictures it.
    qlip: { skip: true },
    docs: {
      description: {
        story:
          'Renders answers led by their key in a 260px box, with labels of one, two and three lines, each alone, with a badge on a line of its own, and with a description. The middle of every key is on the middle of the first line of its label.',
      },
    },
  },
  render: () => (
    <StoryRowBox className='key-lines-box' width={260} caption='A 260px box'>
      <ReqoreControlGroup vertical fluid>
        {KEYED_LABELS.flatMap(({ lines, label }) =>
          [{}, { badge: 'Suggested' }, { description: 'What it does.' }].map((props, index) => (
            <ReqoreButton
              key={`${lines}-${index}`}
              className='story-keyed-label'
              data-lines={lines}
              wrap
              fluid
              textAlign='left'
              leading={<ReqoreKeyboardShortcut shortcut={String(index + 1)} />}
              {...props}
            >
              {label}
            </ReqoreButton>
          ))
        )}
      </ReqoreControlGroup>
    </StoryRowBox>
  ),
  play: async ({ canvasElement }) => {
    await waitFor(() => requiredElement('.story-keyed-label', 'an answer', canvasElement));
    const answers = Array.from(canvasElement.querySelectorAll<HTMLElement>('.story-keyed-label'));
    await expect(answers).toHaveLength(KEYED_LABELS.length * 3);
    for (const answer of answers) {
      const lines = linesOf(
        requiredElement(
          '.reqore-button-text-content:not(.reqore-active):not(.reqore-invisible)',
          'the label',
          answer
        )
      );
      await expect(lines).toHaveLength(Number(answer.dataset.lines));
      await expectKeyOnTheFirstLine(
        requiredElement('.reqore-button-leading .reqore-keyboard-shortcut', 'the key', answer),
        lines[0]
      );
      if (lines.length > 1) {
        // a key taller than the line reaches over the button's padding: it moves no words down
        const style = getComputedStyle(answer);
        const label = requiredElement('.reqore-button-text-content', 'the label', answer);
        await expect(
          label.parentElement!.getBoundingClientRect().top - answer.getBoundingClientRect().top
        ).toBeCloseTo(parseFloat(style.paddingTop) + parseFloat(style.borderTopWidth), 0);
      }
      const badge = answer.querySelector('.reqore-button-badge');
      if (badge) {
        await expect(badge.getBoundingClientRect().top).toBeGreaterThanOrEqual(
          lines[lines.length - 1].bottom - 1
        );
      }
    }
  },
};

const TAP_TOOLS: { icon: IReqoreIconName; label: string }[] = [
  { icon: 'RefreshLine', label: 'Refresh' },
  { icon: 'DownloadLine', label: 'Download' },
  { icon: 'Settings3Line', label: 'Settings' },
];

/** A toolbar of small icon buttons and a menu, with a finger's area (`tapArea`) or without one. */
const SmallTools = ({ withArea }: { withArea: boolean }) => (
  <ReqoreControlGroup
    className={withArea ? 'tools-with-area' : 'tools-without-area'}
    gapSize='big'
  >
    {TAP_TOOLS.map(({ icon, label }) => (
      <ReqoreButton
        key={label}
        size='small'
        icon={icon}
        tooltip={label}
        aria-label={label}
        tapArea={withArea || undefined}
      />
    ))}
    <ReqoreDropdown
      size='small'
      icon='MoreLine'
      showCaret={false}
      aria-label='More'
      items={[{ label: 'Rename' }, { label: 'Duplicate' }]}
      tapArea={withArea || undefined}
    />
  </ReqoreControlGroup>
);

export const SmallControlsTakeAFingersTap: Story = {
  tags: ['touch'],
  globals: PHONE_STORY.globals,
  parameters: {
    ...PHONE_STORY.parameters,
    docs: {
      description: {
        story:
          'Renders, on a phone (390px), a toolbar of small icon buttons and a menu with a tap area (`tapArea`, 44px each way), the same toolbar without one, and a small panel whose collapse button has one (`collapseButtonProps`). Each is drawn at its own size; a finger that lands just outside one of the first toolbar\'s buttons still reaches it, past the area it does not, and a tap beside the collapse button folds the panel.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical gapSize='huge'>
      <StoryRowBox className='tap-area-box' width={340} caption='With a tap area'>
        <SmallTools withArea />
      </StoryRowBox>
      <StoryRowBox className='no-tap-area-box' width={340} caption='Without'>
        <SmallTools withArea={false} />
      </StoryRowBox>
      <ReqorePanel
        className='rules-panel'
        label='Rules'
        size='small'
        collapsible
        collapseButtonProps={{ tapArea: true }}
      >
        Three rules apply to this queue.
      </ReqorePanel>
    </ReqoreControlGroup>
  ),
  play: async ({ canvasElement }) => {
    await withTouchScreen(async (touch) => {
      const withArea = await waitFor(() => {
        const found = canvasElement.querySelectorAll<HTMLElement>('.tools-with-area .reqore-button');
        expect(found).toHaveLength(TAP_TOOLS.length + 1);
        return found;
      });
      const without = canvasElement.querySelectorAll<HTMLElement>(
        '.tools-without-area .reqore-button'
      );
      await expect(without).toHaveLength(withArea.length);

      for (const [index, button] of Array.from(withArea).entries()) {
        // drawn as its twin without the area: the area is not drawn, nor does it take room
        const box = button.getBoundingClientRect();
        const twin = without[index].getBoundingClientRect();
        await expect(Math.abs(box.width - twin.width)).toBeLessThan(0.5);
        await expect(Math.abs(box.height - twin.height)).toBeLessThan(0.5);
      }

      // the area is a touch screen's: where the browser is not one, there is nothing to reach
      if (!touch.real) {
        return;
      }

      for (const [index, button] of Array.from(withArea).entries()) {
        await expectTapAreaBeside(button, 'top');
        await expectTapAreaBeside(button, 'bottom');
        await expect(tapBesideReaches(without[index], 'top', 4)).toBe(false);
      }

      const collapse = canvasElement
        .querySelector('.rules-panel [aria-label="Hide"]')!
        .closest<HTMLElement>('.reqore-button')!;
      await expectTapAreaBeside(collapse, 'left');
      const box = collapse.getBoundingClientRect();
      await touch.tap({ x: box.left - 4, y: box.top + box.height / 2 });
      await waitFor(() =>
        expect(canvasElement.querySelector('.rules-panel .reqore-panel-content')).toBeNull()
      );
    });
  },
};
