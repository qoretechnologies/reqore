import { StoryFn, StoryObj } from '@storybook/react';
import { expect, waitFor } from 'storybook/test';
import { noop } from 'lodash';
import { useLayoutEffect, useRef, useState } from 'react';
import { IReqoreTagProps } from '../../components/Tag';
import { IReqoreTagGroup } from '../../components/Tag/group';
import {
  ReqoreButton,
  ReqoreControlGroup,
  ReqoreDataView,
  ReqoreDescriptionList,
  ReqoreKeyValueTable,
  ReqoreP,
  ReqorePanel,
  ReqoreTag,
  ReqoreTagGroup,
  ReqoreVerticalSpacer,
} from '../../index';
import {
  computedChannels,
  expectMinimalTagsReadOnTheirSurface,
  expectWordsReadOnTheirFill,
} from '../utils/tagContrast';
import { TAG_HORIZONTAL_PADDING_FROM_SIZE } from '../../constants/sizes';
import { expectTapAreaBeside, tapBesideReaches } from '../utils/tapArea';
import { PHONE_STORY, withTouchScreen } from '../utils/touchScreen';
import { withViewport } from '../utils/viewport';
import { StoryMeta } from '../utils';
import { ALL_SIZES, RadiusSizeArg, SizeArg, argManager } from '../utils/args';

const { createArg } = argManager<IReqoreTagGroup & IReqoreTagProps>();

const meta = {
  title: 'Form/Tag',
  component: ReqoreTag,
  args: {
    onClick: noop,
    onRemoveClick: noop,
    rightIcon: 'EBike2Line',
    actions: [
      {
        icon: '24HoursFill',
        onClick: noop,
        disabled: true,
        intent: 'info',
        tooltip: { content: 'I am a tooltip' },
      },
      {
        icon: 'SpyFill',
        onClick: noop,
        intent: 'success',
      },
    ],
  },
  argTypes: {
    ...SizeArg,
    ...RadiusSizeArg,
    ...createArg('columns', {
      name: 'Columns',
      description: 'Number of columns',
      control: 'number',
    }),
    ...createArg('onClick', {
      defaultValue: noop,
      table: {
        disable: true,
      },
    }),
    ...createArg('onRemoveClick', {
      defaultValue: noop,
      table: {
        disable: true,
      },
    }),
    ...createArg('rightIcon', {
      defaultValue: 'EBike2Line',
      name: 'Right Icon',
      description: 'Right icon',
      control: 'text',
    }),
    ...createArg('actions', {
      table: {
        disable: true,
      },
    }),
    ...createArg('appearance', {
      defaultValue: 'solid',
      name: 'Appearance',
      description:
        "How much of the tag the colour paints: `solid` fills it (default), `soft` draws a ring and the label over a 20% wash of the colour, `text` colours only the label and icons.",
      options: ['solid', 'soft', 'text'],
      control: 'select',
    }),
    ...createArg('readOnly', {
      defaultValue: false,
      name: 'Read only',
      description:
        'Marks the tag as something that cannot be acted on right now, WITHOUT taking its pointer events away — so its tooltip and its actions still answer and can say why. It does NOT withhold `onClick`: a read-only `ReqoreTag`, `ReqoreButton` or `ReqoreCheckbox` still fires the handler it was given, which is why the ReadOnly story below renders one with an `onClick`. Refusing the CHANGE belongs to whatever owns the choice — `ReqoreDropdown` / `ReqoreSelect` items, `ReqoreRadioGroup` items, `ReqoreRating` and `ReqoreSegmentedControl` all decline a read-only selection — so on a tag, withhold the handler yourself. Unlike `disabled`, which dims the tag and removes it from interaction entirely, taking any explanation with it.',
      control: 'boolean',
    }),
  },
} as StoryMeta<typeof ReqoreTag>;

export default meta;
type Story = StoryObj<typeof meta>;

const Template: StoryFn<IReqoreTagProps> = (args) => {
  return (
    <>
      <ReqoreTagGroup>
        <ReqoreTag {...args} actions={null} onRemoveClick={null} rightIcon={null} label={1} />
        <ReqoreTag
          {...args}
          actions={null}
          onRemoveClick={null}
          rightIcon={null}
          label='Basic Tag'
          onClick={() => console.log('Tag clicked')}
        />
        <ReqoreTag
          {...args}
          actions={null}
          onRemoveClick={null}
          rightIcon={null}
          label={null}
          icon='Asterisk'
          onClick={() => console.log('Tag clicked')}
        />
        <ReqoreTag
          {...args}
          onRemoveClick={null}
          rightIcon={null}
          label={null}
          icon='UsbLine'
          onClick={() => console.log('Tag clicked')}
        />
        <ReqoreTag
          {...args}
          actions={null}
          onRemoveClick={null}
          rightIcon={null}
          labelKey='Number'
          label={2}
        />
        <ReqoreTag label='With Icon' icon='AlarmWarningLine' {...args} />
        <ReqoreTag
          {...args}
          labelKey='Without label'
          icon='AlarmWarningLine'
          rightIcon='24HoursFill'
        />
        <ReqoreTag
          label='With Icon Colors'
          icon='AlarmWarningLine'
          {...args}
          iconColor='warning:lighten:2'
        />
        <ReqoreTag labelKey='Tag with' label='Label Key' icon='AlarmWarningLine' {...args} />
        <ReqoreTag
          labelKey='Compact Tag with'
          label='Label Key'
          icon='AlarmWarningLine'
          compact
          {...args}
        />
        <ReqoreTag labelKey='Key' label='value' {...args} />
        <ReqoreTag icon='QuestionAnswerLine' {...args} fixed />
        <ReqoreTag label='Non Flat Tag' icon='BaiduLine' flat={false} {...args} />
        <ReqoreTag label='Disabled Tag' disabled icon='AlarmWarningLine' {...args} />
        <ReqoreTag
          label='300px Tag'
          width='300px'
          fixed
          icon='AlarmWarningLine'
          {...args}
          tooltip='I am wiiiiiiide'
          actions={[
            {
              icon: 'ErrorWarningLine',
              onClick: noop,
              intent: 'info',
              tooltip: {
                content: 'IF YOU CAN SEE ME ITS A BUG!!! I HAVE show: false',
                openOnMount: true,
                intent: 'danger',
              },
              show: false,
            },
            {
              icon: '24HoursFill',
              onClick: noop,
              disabled: true,
              intent: 'info',
              tooltip: { content: 'I am a tooltip' },
            },
            {
              icon: 'SpyFill',
              onClick: noop,
              intent: 'success',
            },
          ]}
        />
        <ReqoreTag
          label='300px fixed Tag with a big description that should wrap and make the tag bigger'
          width='300px'
          fixed
          icon='AlarmWarningLine'
          {...args}
          tooltip='I am wiiiiiiide'
          actions={[
            {
              icon: 'ErrorWarningLine',
              onClick: noop,
              intent: 'info',
              tooltip: {
                content: 'IF YOU CAN SEE ME ITS A BUG!!! I HAVE show: false',
                openOnMount: true,
                intent: 'danger',
              },
              show: false,
            },
            {
              icon: '24HoursFill',
              onClick: noop,
              disabled: true,
              intent: 'info',
              tooltip: { content: 'I am a tooltip' },
            },
            {
              icon: 'SpyFill',
              onClick: noop,
              intent: 'success',
            },
          ]}
        />
        <ReqoreTag label='Danger Tag' icon='AlarmWarningLine' intent='danger' {...args} />
        <ReqoreTag label='Transparent tag' icon='Ghost2Line' {...args} color='transparent' />
        <ReqoreTag
          label='Custom Color Tag'
          icon='AlarmWarningLine'
          color='#38fdb2'
          {...args}
          tooltip={{ content: 'Hm, another tooltip', openOnMount: true }}
        />
        <ReqoreTag
          label='Custom Effect Tag'
          effect={{
            gradient: {
              colors: '#ff47a3',
            },
          }}
          labelKeyEffect={{
            gradient: {
              colors: '#b8f58a',
            },
            weight: 'thin',
            spaced: 2,
            uppercase: true,
          }}
          labelEffect={{
            gradient: {
              colors: {
                0: '#00e3e8',
                100: '#143a40',
              },
            },
            weight: 'bold',
          }}
          labelKey='Effect'
          icon='Css3Fill'
          {...args}
        />
        <ReqoreTag
          {...args}
          label='No Buttons Tag'
          icon='CarLine'
          color='#0b4578'
          rightIcon={args.rightIcon}
          actions={null}
          onRemoveClick={null}
        />
        <ReqoreTag
          {...args}
          label='Minimal Tag'
          minimal
          icon='ShareForward2Fill'
          rightIcon={args.rightIcon}
          actions={null}
          onRemoveClick={null}
        />
        <ReqoreTag
          {...args}
          label='Minimal Tag with Intent'
          minimal
          intent='warning'
          icon='ShareForward2Fill'
          rightIcon={args.rightIcon}
          actions={null}
          onRemoveClick={null}
        />
        <ReqoreTag
          {...args}
          labelKey='Minimal Tag '
          label='with Intent and Key'
          minimal
          intent='success'
          icon='CodeView'
          rightIcon={args.rightIcon}
          actions={null}
          onRemoveClick={null}
        />
        <ReqoreTag
          {...args}
          labelKey='This is the key for a wrapped tag'
          label='Wrapped tag with some long text and width specified, no wrap specified'
          icon='ShareForward2Fill'
          rightIcon={args.rightIcon}
          width='400px'
          onRemoveClick={null}
          actions={[
            {
              icon: '24HoursFill',
              onClick: noop,
              disabled: true,
              intent: 'info',
              tooltip: { content: 'I am a tooltip' },
            },
            {
              icon: 'SpyFill',
              onClick: noop,
              intent: 'success',
              tooltip: { content: 'Hm, another tooltip', openOnMount: true },
            },
          ]}
        />
        <ReqoreTag
          {...args}
          labelKey='This is the key for a wrapped tag'
          label='Wrapped tag with some long text and NO width specified, AND wrap specified'
          icon='ShareForward2Fill'
          rightIcon={args.rightIcon}
          leftIconColor='#00fafd'
          rightIconColor='#eb0e8c'
          wrap
          onRemoveClick={null}
          actions={[
            {
              icon: '24HoursFill',
              onClick: noop,
              disabled: true,
              intent: 'info',
              tooltip: { content: 'I am a tooltip' },
            },
            {
              icon: 'SpyFill',
              onClick: noop,
              intent: 'success',
              tooltip: { content: 'Hm, another tooltip', openOnMount: true },
            },
          ]}
        />
        <ReqoreTag
          {...args}
          labelKey='Fixed'
          fixed='key'
          label='Wrapped tag with some long text and NO width specified, AND wrap specified, with fixed key'
          icon='DriveLine'
          rightIcon={args.rightIcon}
          wrap
          onRemoveClick={null}
          actions={[
            {
              icon: '24HoursFill',
              onClick: noop,
              disabled: true,
              intent: 'info',
              tooltip: { content: 'I am a tooltip' },
            },
            {
              icon: 'SpyFill',
              onClick: noop,
              intent: 'success',
              tooltip: { content: 'Hm, another tooltip', openOnMount: true },
            },
          ]}
        />
        <ReqoreTag
          {...args}
          labelKey='Wrapped tag with some long text and NO width specified, AND wrap specified, with fixed label, Wrapped tag with some long text and NO width specified, AND wrap specified, with fixed label'
          fixed='label'
          label='Fixed'
          icon='DriveLine'
          rightIcon={args.rightIcon}
          wrap
          onRemoveClick={null}
          actions={[
            {
              icon: '24HoursFill',
              onClick: noop,
              disabled: true,
              intent: 'info',
              tooltip: { content: 'I am a tooltip' },
            },
            {
              icon: 'SpyFill',
              onClick: noop,
              intent: 'success',
              tooltip: { content: 'Hm, another tooltip', openOnMount: true },
            },
          ]}
        />
      </ReqoreTagGroup>
      <ReqoreVerticalSpacer height={5} />
      <ReqoreTagGroup>
        <ReqoreTag label='Center aligned' align='center' {...args} />
      </ReqoreTagGroup>
      <ReqoreVerticalSpacer height={5} />
      <ReqoreTagGroup>
        <ReqoreTag label='Right aligned' align='right' {...args} />
      </ReqoreTagGroup>
      <ReqoreTagGroup>
        <ReqoreTag
          label='With hidden action'
          {...args}
          actions={[...args.actions, { icon: 'VolumeDownLine', show: 'hover' }]}
        />
      </ReqoreTagGroup>
    </>
  );
};

export const Basic: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Tag in its default configuration.',
      },
    },
  },
  render: Template,
};

export const Badge: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Tag with a badge attached.',
      },
    },
  },
  render: Template,
  args: { asBadge: true },
};

export const Wrap: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Tag with content wrapping enabled.',
      },
    },
  },
  render: Template,
  args: { wrap: true },
};

export const Minimal: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Tag in its minimal variant.',
      },
    },
  },
  render: Template,
  args: { minimal: true },
};

export const NotFlat: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Tag with flat={false} so the elevated look is applied.',
      },
    },
  },
  render: Template,
  args: { flat: false },
};

export const WithTextAligns: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Tag with different text alignments across the items.',
      },
    },
  },
  render: Template,
  args: { labelAlign: 'right', labelKeyAlign: 'center' },
};

export const Effect = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Tag with a gradient/typography effect applied.',
      },
    },
  },
  render: Template,

  args: {
    effect: {
      gradient: {
        direction: 'to right bottom',
        colors: { 0: '#33023c', 100: '#0a487b' },
      },
      color: '#ffffff',
      spaced: 2,
      uppercase: true,
      weight: 'thick',
      textSize: 'small',
    },
  },
};

export const Raised: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Tag with the shared raised treatment — the same inset highlight and ' +
          'shadow Panel, Button, Callout and EntityRow use, so a raised tag sits in the ' +
          'same material as the raised surfaces around it. Suppressed when the tag is ' +
          'not flat, because the border already draws that edge.',
      },
    },
  },
  render: Template,
  args: { raised: true },
};

export const MonospaceFontFamily: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Renders Tag with effect.fontFamily set to the 'mono' shorthand. A tag showing " +
          'a literal value — an id, a data path, an error code — reads better in ' +
          'monospace, and until now the tag hardcoded system-ui, so consumers had to ' +
          'override it with a descendant selector. The effect wins instead.',
      },
    },
  },
  render: Template,
  args: { effect: { fontFamily: 'mono' } },
};

export const InlineInProse: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'A tag sized to sit inside a sentence: `paddingSize` takes the vertical ' +
          'padding below the 4px the tag used to hardcode, and `verticalAlign=\'baseline\'` ' +
          'puts its label on the text baseline instead of centring the box on the ' +
          "line's midline. Note that `size` alone cannot do this — with `wrap` set the " +
          'tag uses `min-height`, so the box grows to its label and every size renders ' +
          'the same height.',
      },
    },
  },
  render: Template,
  args: { size: 'small', paddingSize: 'micro', verticalAlign: 'baseline', wrap: true },
};

export const Loading: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Tag in its loading state.',
      },
    },
  },
  render: Template,
  args: { loading: true },
};

export const RadiusSize: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Tag at every radius size to show the border-radius scale.',
      },
    },
  },
  render: () => (
    <ReqoreTagGroup>
      {ALL_SIZES.map((rs) => (
        <ReqoreTag key={rs} size='normal' radiusSize={rs} label={`radiusSize="${rs}"`} />
      ))}
    </ReqoreTagGroup>
  ),
};


/**
 * Same guard as ReqorePanel: a tag action declared `show: 'hover'` is hidden
 * only where the pointer can hover. On touch it stays visible, because
 * `display: none` there would leave no route to the action at all.
 */
export const HoverActionReachableWithoutHover: Story = {
  args: {
    label: 'Tag with a hover action',
    actions: [{ icon: 'DeleteBinLine', show: 'hover', className: 'hover-gated-tag-action' }],
  },
  parameters: {
    // No snapshot — same reasoning as the ReqorePanel story: the action is
    // hidden at rest on a hovering pointer, so the capture shows a bare tag and
    // reviews as empty. The play test still runs in CI and is the real coverage.
    qlip: { skip: true },
    docs: {
      description: {
        story:
          "Renders a tag whose delete action is declared `show: 'hover'`. Hidden at rest on a hovering pointer; the hover-hiding rule sits inside a `(hover: hover) and (pointer: fine)` query so touch devices render it visible instead of unreachable.",
      },
    },
  },
  play: async () => {
    const action = await waitFor(() => {
      const el = document.querySelector('.hover-gated-tag-action') as HTMLElement;
      expect(el).toBeTruthy();
      return el;
    });

    // Desktop still hides it at rest — catches an inverted or mistyped query.
    expect(getComputedStyle(action).display).toBe('none');

    const gated = Array.from(document.styleSheets).some((sheet) => {
      let rules: CSSRuleList;
      try {
        rules = sheet.cssRules;
      } catch {
        return false;
      }
      return Array.from(rules).some(
        (rule) =>
          rule instanceof CSSMediaRule &&
          rule.conditionText.includes('hover') &&
          rule.cssText.includes('reqore-tag-action-hidden')
      );
    });
    expect(gated).toBe(true);
  },
};

export const MaxWidth: Story = {
  render: () => (
    <ReqoreTagGroup>
      <ReqoreTag
        label='https://tools.example.com:8011/webhooks/paddle-notifications'
        maxWidth='30ch'
        tooltip='https://tools.example.com:8011/webhooks/paddle-notifications'
      />
      <ReqoreTag labelKey='POST' label='/orders/{id}/fulfilments' maxWidth='24ch' />
      <ReqoreTag
        icon='LinkM'
        label='https://tools.example.com:8011/api/latest/services'
        rightIcon='ExternalLinkLine'
        maxWidth='28ch'
      />
      <ReqoreTag label='short' maxWidth='30ch' />
      <ReqoreTag label='https://tools.example.com:8011/very/long/wrapped' maxWidth='24ch' wrap />
    </ReqoreTagGroup>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'Renders tags capped with `maxWidth`. A label longer than the cap truncates with an ellipsis while the icons, the label key and the right icon keep their full size; a short label keeps its natural width rather than being padded out to the cap the way `width` would; and a `wrap` tag ignores the cap, because wrapping asks for more lines rather than fewer characters.',
      },
    },
  },
  play: async () => {
    const tags = await waitFor(() => {
      const found = document.querySelectorAll('.reqore-tag');
      expect(found.length).toBe(5);
      return Array.from(found) as HTMLElement[];
    });

    // The cap is honoured, and it beats the implicit max-width: 100%. A browser
    // resolves the `ch` to pixels, so the assertion is that a bound exists and the
    // tag respects it — not the literal the caller wrote.
    const cap = parseFloat(getComputedStyle(tags[0]).maxWidth);
    expect(Number.isFinite(cap)).toBe(true);
    expect(tags[0].getBoundingClientRect().width).toBeLessThanOrEqual(cap + 1);

    // The label overflows its own box and therefore ellipsizes, rather than the tag
    // clipping a centred label at both ends — which is what a bare max-width did.
    const label = tags[0].querySelector('.reqore-tag-label') as HTMLElement;
    expect(getComputedStyle(label).textOverflow).toBe('ellipsis');
    expect(label.scrollWidth).toBeGreaterThan(label.clientWidth);

    // The key half stays whole: a truncated "POST" would say nothing.
    const key = tags[1].querySelector('.reqore-tag-key-content') as HTMLElement;
    expect(key.textContent).toBe('POST');
    expect(key.scrollWidth).toBe(key.clientWidth);

    // A short label is not padded out to the cap — that is what `width` is for.
    expect(tags[3].getBoundingClientRect().width).toBeLessThan(
      tags[0].getBoundingClientRect().width
    );

    // `wrap` wins: no label box, so nothing truncates.
    expect(tags[4].querySelector('.reqore-tag-label')).toBeNull();
  },
};


export const MaxWidthTruncateMiddle: Story = {
  render: () => (
    <ReqoreTagGroup>
      {/* Same host, different webhook — the tail is the only thing telling them
          apart, so dropping it would render both identically. */}
      <ReqoreTag
        label='https://tools.example.com:8011/webhooks/paddle-notifications'
        maxWidth='34ch'
        truncate='middle'
      />
      <ReqoreTag
        label='https://tools.example.com:8011/webhooks/stripe-notifications'
        maxWidth='34ch'
        truncate='middle'
      />
      {/* The same two with the default end truncation, for contrast: both read the
          same, which is what this option exists to avoid. */}
      <ReqoreTag
        label='https://tools.example.com:8011/webhooks/paddle-notifications'
        maxWidth='34ch'
      />
      <ReqoreTag
        label='https://tools.example.com:8011/webhooks/stripe-notifications'
        maxWidth='34ch'
      />
      {/* With a label key beside it — the key is fixed, so the label gets whatever is
          left, which is the case a consumer hits first. */}
      <ReqoreTag
        labelKey='POST'
        label='https://tools.example.com:8011/webhooks/paddle-notifications'
        maxWidth='34ch'
        truncate='middle'
      />
    </ReqoreTagGroup>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Renders `truncate='middle'` beside the default. The first two tags share a host and differ only at the end, so keeping both ends tells them apart; the second two are the same values with the tail dropped, and read identically. Both are pure CSS — the whole label stays in the DOM either way, so the value is still selectable, copyable and read out in full by a screen reader.",
      },
    },
  },
  play: async () => {
    const tags = await waitFor(() => {
      const found = document.querySelectorAll('.reqore-tag');
      expect(found.length).toBe(5);
      return Array.from(found) as HTMLElement[];
    });

    const parts = (tag: HTMLElement) => [
      tag.querySelector('.reqore-tag-label-head') as HTMLElement,
      tag.querySelector('.reqore-tag-label-tail') as HTMLElement,
    ];

    const [paddleHead, paddleTail] = parts(tags[0]);
    const [, stripeTail] = parts(tags[1]);

    // Nothing is thrown away: the DOM still holds the whole value.
    expect(`${paddleHead.textContent}${paddleTail.textContent}`).toBe(
      'https://tools.example.com:8011/webhooks/paddle-notifications'
    );

    // The head is what actually shortens...
    expect(paddleHead.scrollWidth).toBeGreaterThan(paddleHead.clientWidth);
    // ...and the pinned tail is fully visible, which is the whole point.
    expect(paddleTail.scrollWidth).toBe(paddleTail.clientWidth);

    // The two are distinguishable on screen, which they would not be end-truncated.
    expect(paddleTail.textContent).not.toBe(stripeTail.textContent);
    expect(stripeTail.textContent).toContain('notifications');

    // The default keeps the single label box and no pinned tail.
    expect(tags[2].querySelector('.reqore-tag-label')).toBeTruthy();
    expect(tags[2].querySelector('.reqore-tag-label-tail')).toBeNull();
  },
};

export const ReadOnly: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "The three states a tag can be in, side by side. `disabled` is `pointer-events: none` — the tag dims and nothing on it can be hovered or pressed, so a tooltip explaining WHY is unreachable. `readOnly` only marks the tag `cursor: not-allowed`: it keeps full opacity and its pointer events, so its tooltip and its actions still answer. It does not withhold the `onClick` the middle tag here is given — the tag says the press will not help, it does not refuse it — so a caller who needs the press refused withholds the handler. Reach for `readOnly` whenever the user has to be able to find out why something is unavailable.",
      },
    },
  },
  render: () => (
    <ReqoreTagGroup>
      <ReqoreTag label='Available' icon='CheckLine' intent='success' onClick={noop} />
      <ReqoreTag
        label='Needs the Enterprise licence'
        icon='LockLine'
        readOnly
        onClick={noop}
        tooltip={{ content: 'Available on the Enterprise plan' }}
      />
      <ReqoreTag label='Turned off' icon='ForbidLine' disabled onClick={noop} />
    </ReqoreTagGroup>
  ),
  play: async () => {
    const tags = await waitFor(() => {
      const found = document.querySelectorAll('.reqore-tag');
      expect(found.length).toBe(3);
      return Array.from(found) as HTMLElement[];
    });

    const [available, readOnly, disabled] = tags.map((tag) => getComputedStyle(tag));

    expect(available.cursor).toBe('pointer');

    // The read-only tag is still fully there to be hovered and read.
    expect(readOnly.cursor).toBe('not-allowed');
    expect(readOnly.pointerEvents).toBe('auto');
    expect(readOnly.opacity).toBe('1');

    // The disabled one is not, which is why it cannot carry a reason.
    expect(disabled.pointerEvents).toBe('none');
    expect(disabled.opacity).toBe('0.5');
  },
};

/* ---------------------------------------------------------------------------------
 * appearance: 'soft' | 'text'
 * ------------------------------------------------------------------------------- */

const APPEARANCE_INTENTS: IReqoreTagProps['intent'][] = [
  'info',
  'success',
  'pending',
  'warning',
  'danger',
  'muted',
];

const APPEARANCE_INTENT_ICONS: Record<string, IReqoreTagProps['icon']> = {
  info: 'InformationLine',
  success: 'CheckboxCircleLine',
  pending: 'TimerLine',
  warning: 'AlertLine',
  danger: 'ErrorWarningLine',
  muted: 'ForbidLine',
};

/**
 * One row per intent (then a custom `color`, an `effect.color` and no colour at all),
 * each with the same four tags: icon + label, a key/value tag, a removable tag with a
 * right icon, and a clickable pill. Then every size, and the three appearances side by
 * side so the soft and text looks can be compared with the solid one they replace.
 */
const AppearanceMatrix = ({ appearance }: { appearance: IReqoreTagProps['appearance'] }) => {
  const rows: { name: string; props: Partial<IReqoreTagProps>; icon: IReqoreTagProps['icon'] }[] =
    [
      ...APPEARANCE_INTENTS.map((intent) => ({
        name: intent,
        props: { intent },
        icon: APPEARANCE_INTENT_ICONS[intent],
      })),
      { name: 'color', props: { color: '#8e44ad' }, icon: 'PaletteLine' },
      { name: 'effect.color', props: { effect: { color: '#1abc9c' } }, icon: 'DropLine' },
      { name: 'no colour', props: {}, icon: 'PriceTag3Line' },
    ];

  return (
    <div className='appearance-matrix'>
      {rows.map(({ name, props, icon }) => (
        <ReqoreTagGroup
          key={name}
          appearance={appearance}
          className={`appearance-row appearance-row-${name.replace(/[^a-z]/g, '-')}`}
          style={{ marginBottom: 8 }}
        >
          <ReqoreTag {...props} icon={icon} label={name} />
          <ReqoreTag {...props} labelKey='status' label={name} />
          <ReqoreTag
            {...props}
            label='Removable'
            rightIcon='ArrowRightSLine'
            onRemoveClick={noop}
          />
          <ReqoreTag {...props} icon={icon} label='Pill' radiusSize='huge' onClick={noop} />
        </ReqoreTagGroup>
      ))}
      <ReqoreVerticalSpacer height={10} />
      <ReqoreTagGroup appearance={appearance} className='appearance-sizes'>
        {ALL_SIZES.map((size) => (
          <ReqoreTag
            key={size}
            size={size}
            intent='success'
            icon='CheckboxCircleLine'
            label={size}
            onRemoveClick={noop}
          />
        ))}
      </ReqoreTagGroup>
      <ReqoreVerticalSpacer height={10} />
      <ReqoreTagGroup className='appearance-compare'>
        <ReqoreTag intent='danger' icon='ErrorWarningLine' label='Solid' appearance='solid' />
        <ReqoreTag intent='danger' icon='ErrorWarningLine' label='Soft' appearance='soft' />
        <ReqoreTag intent='danger' icon='ErrorWarningLine' label='Text' appearance='text' />
      </ReqoreTagGroup>
    </div>
  );
};

/** WCAG contrast of two `rgb()`/`rgba()` colours, compositing alpha over `under`. */
const parseRgb = (value: string): number[] => (value.match(/[\d.]+/g) || []).map(Number);

const compose = (top: number[], under: number[]): number[] => {
  const alpha = top[3] ?? 1;

  return [0, 1, 2].map((i) => top[i] * alpha + under[i] * (1 - alpha));
};

const luminance = ([r, g, b]: number[]) => {
  const [lr, lg, lb] = [r, g, b].map((c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });

  return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
};

const contrast = (a: number[], b: number[]) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);

  return (hi + 0.05) / (lo + 0.05);
};

/** The opaque colour behind an element: the first ancestor that paints a background. */
const surfaceBehind = (element: HTMLElement): number[] => {
  let node = element.parentElement;

  while (node) {
    const background = parseRgb(getComputedStyle(node).backgroundColor);

    if (background.length && (background[3] ?? 1) === 1) {
      return background;
    }

    node = node.parentElement;
  }

  return [255, 255, 255];
};

const expectAppearance = async (appearance: 'soft' | 'text') => {
  const tags = await waitFor(() => {
    const found = document.querySelectorAll('.appearance-row .reqore-tag');
    // 9 rows × 4 tags
    expect(found.length).toBe(36);
    return Array.from(found) as HTMLElement[];
  });

  for (const tag of tags) {
    const style = getComputedStyle(tag);
    const text = parseRgb(style.color);
    const background = parseRgb(style.backgroundColor);
    const behind = surfaceBehind(tag);

    if (appearance === 'soft') {
      // The ring is drawn inside the edge, and the wash is the colour at 20%.
      expect(style.boxShadow).toContain('inset');
      expect(background[3]).toBeCloseTo(0.2, 2);
    } else {
      expect(style.boxShadow).toBe('none');
      expect(style.backgroundColor).toBe('rgba(0, 0, 0, 0)');
    }

    // The label reads on what it sits on: 4.5:1 is the target, measured here against
    // the real page (a shade off the theme's own surface), hence a little slack.
    expect(
      contrast(text, compose(background, behind)),
      `contrast of "${tag.textContent}"`
    ).toBeGreaterThan(4);
  }

  // A chromatic intent keeps its hue: the success label is green, not white or black.
  const [r, g, b] = parseRgb(
    getComputedStyle(document.querySelector('.appearance-row-success .reqore-tag')).color
  );
  expect(g).toBeGreaterThan(r);
  expect(g).toBeGreaterThan(b);

  // The group's appearance reached its tags, and a soft or text tag is exactly the
  // size of a solid one next to it.
  const compare = Array.from(
    document.querySelectorAll('.appearance-compare .reqore-tag')
  ) as HTMLElement[];
  const heights = compare.map((tag) => tag.getBoundingClientRect().height);
  expect(new Set(heights).size).toBe(1);

  // The remove button still renders on every removable tag.
  expect(document.querySelectorAll('.appearance-row .reqore-tag-remove').length).toBe(9);
};

export const Soft: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Renders `appearance='soft'` tags for every intent, a custom `color`, an `effect.color` and no colour — with icons, a label key, a remove button and a pill — then every size, and a solid / soft / text comparison. Only the 1px ring and the label carry the colour, over a 20% wash of it.",
      },
    },
  },
  render: () => <AppearanceMatrix appearance='soft' />,
  play: async () => expectAppearance('soft'),
};

export const SoftLight: Story = {
  args: { mainTheme: '#f4f4f4' } as Story['args'],
  parameters: {
    docs: {
      description: {
        story:
          "Renders the soft tags on a light theme: the label and ring take a darker shade of each colour, so every intent still reads on its 20% wash.",
      },
    },
  },
  render: () => <AppearanceMatrix appearance='soft' />,
  play: async () => expectAppearance('soft'),
};

export const SoftMobile: Story = {
  parameters: {
    viewport: { defaultViewport: 'mobile1' },
    qlip: { viewport: { width: 380, height: 900 } },
    docs: {
      description: {
        story:
          'Renders the soft tags on a phone-width screen (captured at 380px): each row wraps onto more lines inside the screen instead of overflowing it.',
      },
    },
  },
  render: () => <AppearanceMatrix appearance='soft' />,
  play: async () => {
    await expectAppearance('soft');

    for (const tag of Array.from(document.querySelectorAll('.appearance-matrix .reqore-tag'))) {
      expect(tag.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth);
    }
  },
};

export const Text: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Renders `appearance='text'` tags for every intent, a custom `color`, an `effect.color` and no colour — with icons, a label key, a remove button and a pill — then every size, and a solid / soft / text comparison. Only the label and its icons carry the colour; there is no border and no background.",
      },
    },
  },
  render: () => <AppearanceMatrix appearance='text' />,
  play: async () => expectAppearance('text'),
};

export const TextLight: Story = {
  args: { mainTheme: '#f4f4f4' } as Story['args'],
  parameters: {
    docs: {
      description: {
        story:
          'Renders the text-only tags on a light theme: each label takes a darker shade of its colour, so it still reads on the light surface.',
      },
    },
  },
  render: () => <AppearanceMatrix appearance='text' />,
  play: async () => expectAppearance('text'),
};

export const TextMobile: Story = {
  parameters: {
    viewport: { defaultViewport: 'mobile1' },
    qlip: { viewport: { width: 380, height: 900 } },
    docs: {
      description: {
        story:
          'Renders the text-only tags on a phone-width screen (captured at 380px): each row wraps onto more lines inside the screen instead of overflowing it.',
      },
    },
  },
  render: () => <AppearanceMatrix appearance='text' />,
  play: async () => {
    await expectAppearance('text');

    for (const tag of Array.from(document.querySelectorAll('.appearance-matrix .reqore-tag'))) {
      expect(tag.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth);
    }
  },
};

export const ALongLabelInANarrowBoxEndsInAnEllipsis: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders tags given no cap in a 180px box. A label longer than the box keeps its start and ends in an ellipsis, with or without an icon, which keeps its size; a short label keeps its natural width.',
      },
    },
  },
  render: () => (
    <div
      className='narrow-tag-box'
      style={{ width: 180, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 8 }}
    >
      <ReqoreTag label='Critical · payment provider unreachable for 14 minutes' />
      <ReqoreTag
        icon='AlarmWarningLine'
        intent='danger'
        label='Critical · payment provider unreachable for 14 minutes'
      />
      <ReqoreTag label='Healthy' />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const tags = await waitFor(() => {
      const found = canvasElement.querySelectorAll<HTMLElement>('.narrow-tag-box .reqore-tag');
      expect(found.length).toBe(3);
      return Array.from(found);
    });
    const box = canvasElement.querySelector<HTMLElement>('.narrow-tag-box')!.getBoundingClientRect();

    for (const tag of tags.slice(0, 2)) {
      const tagBox = tag.getBoundingClientRect();
      const words = tag.querySelector('.reqore-tag-label') as HTMLElement;
      expect(tagBox.right, 'the tag stays in its box').toBeLessThanOrEqual(box.right + 0.5);
      expect(getComputedStyle(words).textOverflow).toBe('ellipsis');
      expect(words.scrollWidth, 'the label is longer than the box').toBeGreaterThan(words.clientWidth);
      const wordsBox = words.getBoundingClientRect();
      // cut at its end only: a centred overflow cut it at both ends and hid its first word
      expect(wordsBox.left, 'the first word is inside the tag').toBeGreaterThanOrEqual(tagBox.left - 0.5);
      expect(wordsBox.right, 'the words end inside the tag').toBeLessThanOrEqual(tagBox.right + 0.5);
    }

    // the icon keeps its size beside the shortened label
    const icon = tags[1].querySelector<HTMLElement>('.reqore-icon')!;
    expect(icon.getBoundingClientRect().width).toBeGreaterThan(8);

    // a short label is whole, at its natural width
    const short = tags[2].querySelector('.reqore-tag-label') as HTMLElement;
    expect(short.scrollWidth).toBeLessThanOrEqual(short.clientWidth);
    expect(tags[2].getBoundingClientRect().width).toBeLessThan(box.width / 2);
  },
};

export const ATagInASentenceFlowsLikeText: Story = {
  parameters: {
    qlip: { viewport: { width: 390, height: 844 } },
    docs: {
      description: {
        story:
          'A tag inside a sentence on a phone (390 px), as a template reference reads in prose: with `inline` it flows with the text, starting on the line where the text before it ends and wrapping across lines as a word does, each piece with its own edge and fill. Without it the tag was an unbreakable box: the text before it, the tag and the text after it took a line each.',
      },
    },
  },
  render: () => (
    <div style={{ width: 'min(330px, 100%)' }}>
      <ReqoreP className='sentence'>
        The key is order-
        <ReqoreTag
          className='inline-tag'
          inline
          size='small'
          icon='PriceTag3Line'
          label='Receive order › Customer › Shipping address › Postal code'
        />
        -suffix, as the step names it.
      </ReqoreP>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await withViewport(390, 844, async () => {
      const tag = await waitFor(() => {
        const element = canvasElement.querySelector<HTMLElement>('.inline-tag');
        expect(element).toBeTruthy();
        return element!;
      });
      const sentence = canvasElement.querySelector<HTMLElement>('.sentence')!;
      const pieces = Array.from(tag.getClientRects());
      // it wraps with the text: more than one piece
      await expect(pieces.length, 'the tag wraps across lines').toBeGreaterThan(1);
      // and starts on the first line, where "The key is order-" ends
      const firstLine = sentence.getClientRects()[0] ?? sentence.getBoundingClientRect();
      await expect(
        Math.abs(pieces[0].top - firstLine.top) < 8,
        'the tag starts on the line of the text before it'
      ).toBe(true);
      // its whole label is there, never cut
      await expect(tag.textContent).toContain('Postal code');
    });
  },
};

/** The channels of a computed `rgb(…)` / `rgba(…)`; alpha 1 when it has none. */
const colourChannels = (colour: string): [number, number, number, number] => {
  const [r, g, b, a = 1] = colour.match(/[\d.]+/g)!.map(Number);
  return [r, g, b, a];
};

/** What a tag's wash looks like on the surface it sits on: the first opaque background behind it. */
const expectWashReadsAsAChip = async (canvasElement: HTMLElement) => {
  const tags = await waitFor(() => {
    const found = Array.from(canvasElement.querySelectorAll<HTMLElement>('.reqore-tag'));
    expect(found.length).toBeGreaterThan(0);
    return found;
  });
  for (const tag of tags) {
    let behind = tag.parentElement;
    while (behind && colourChannels(getComputedStyle(behind).backgroundColor)[3] < 1) {
      behind = behind.parentElement;
    }
    const surface = colourChannels(getComputedStyle(behind ?? document.body).backgroundColor);
    const [r, g, b, a] = colourChannels(getComputedStyle(tag).backgroundColor);
    const chip = [r, g, b].map((channel, index) => surface[index] * (1 - a) + channel * a);
    const apart = Math.max(...chip.map((channel, index) => Math.abs(channel - surface[index])));
    // a chip a reader sees as one: at least 12 levels from its surface on some channel
    await expect(
      apart,
      `the "${tag.textContent}" chip against its surface`
    ).toBeGreaterThanOrEqual(12);
  }
};

const UncolouredMinimalTags = () => (
  <ReqoreTagGroup>
    <ReqoreTag minimal label='Data provider' />
    <ReqoreTag minimal label='Records' />
    <ReqoreTag minimal label='Transactions' />
    <ReqoreTag minimal size='small' label='Small' />
  </ReqoreTagGroup>
);

export const MinimalWithoutColour: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders minimal tags with no colour on the dark theme: each is a faint white wash, so it reads as a chip, not as words on the page.',
      },
    },
  },
  render: () => <UncolouredMinimalTags />,
  play: async ({ canvasElement }) => expectWashReadsAsAChip(canvasElement),
};

export const MinimalWithoutColourLight: Story = {
  args: { mainTheme: '#f4f4f4' } as Story['args'],
  parameters: {
    docs: {
      description: {
        story:
          'Renders the same minimal tags with no colour on a light theme: each keeps its grey wash, a chip against the page.',
      },
    },
  },
  render: () => <UncolouredMinimalTags />,
  play: async ({ canvasElement }) => expectWashReadsAsAChip(canvasElement),
};

/** A minimal tag of every kind: no colour, each intent, a grey one and a colour of the caller's. */
const MinimalTagsOfEveryKind = () => (
  <ReqoreTagGroup>
    <ReqoreTag minimal label='Records' />
    <ReqoreTag minimal intent='info' label='Info' />
    <ReqoreTag minimal intent='success' label='Success' />
    <ReqoreTag minimal intent='warning' label='Warning' />
    <ReqoreTag minimal intent='danger' label='Danger' />
    <ReqoreTag minimal intent='muted' label='Muted' />
    <ReqoreTag minimal color='#7d4cdb' label='Purple' />
  </ReqoreTagGroup>
);

/** A minimal tag whose colour is `transparent`: no wash at all, so it is kept out of the chip check. */
const TRANSPARENT_TAG = 'minimal-transparent-tag';

/** Every minimal tag reads on its surface, and the transparent one draws no wash. */
const expectMinimalTagsOnEverySurface = async (canvasElement: HTMLElement) => {
  await waitFor(() => expect(canvasElement.querySelectorAll('.reqore-tag').length).toBeGreaterThan(20));
  await expectMinimalTagsReadOnTheirSurface(canvasElement, `.reqore-tag:not(.${TRANSPARENT_TAG})`);

  const transparent = canvasElement.querySelector<HTMLElement>(`.${TRANSPARENT_TAG}`);

  await expect(transparent, 'the transparent tag').toBeTruthy();
  await expect(
    computedChannels(getComputedStyle(transparent!).backgroundColor)[3],
    'the transparent tag draws no wash'
  ).toBe(0);
  // the muted button's own words, on its translucent grey as it is drawn over the page
  await expectWordsReadOnTheirFill(
    canvasElement.querySelector<HTMLElement>('[data-surface="a muted button"] .reqore-button')!
  );
};

const BADGES = [
  1,
  { label: 'in da middle', align: 'center' as const },
  { label: 'right align', align: 'right' as const },
  2,
];

/**
 * Minimal tags of every kind on the theme's page and on what a page puts them on: a panel and buttons the other way
 * round from the theme (light on a dark theme, dark on a light one), a white, a blue and an intent button (as badges),
 * a data view and a key-value table.
 */
const MinimalTagSurfaces = ({ theme }: { theme: 'dark' | 'light' }) => {
  const other = theme === 'dark' ? ('#ffffff' as const) : ('#1e1e1e' as const);
  const otherName = theme === 'dark' ? 'light' : 'dark';

  return (
    <ReqoreControlGroup vertical gapSize='big' fluid>
      <div data-surface={`the ${theme} page`}>
        <MinimalTagsOfEveryKind />
        <ReqoreTag minimal color='transparent' label='Transparent' className={TRANSPARENT_TAG} />
      </div>
      <ReqorePanel data-surface={`a ${otherName} panel`} customTheme={{ main: other }} padded flat>
        <MinimalTagsOfEveryKind />
      </ReqorePanel>
      <ReqoreControlGroup vertical fluid>
        {[
          { surface: 'a white button', props: { intent: 'white' as const }, label: 'White button' },
          { surface: `a ${otherName} button`, props: { customTheme: { main: other } }, label: `${otherName} button` },
          { surface: 'a blue button', props: { customTheme: { main: '#1f5bb8' as const } }, label: 'Blue button' },
          { surface: 'an intent button', props: { intent: 'success' as const }, label: 'Success button' },
          // Mid-tone surfaces, where the button's own words are dark and a darker wash under them does not read.
          { surface: 'a muted button', props: { intent: 'muted' as const }, label: 'Muted button' },
          { surface: 'an amber button', props: { intent: 'pending' as const }, label: 'Pending button' },
          {
            surface: 'a brown button',
            props: { customTheme: { main: '#a66321' as const } },
            label: 'Brown button',
          },
        ].map(({ surface, props, label }) => (
          <div key={surface} data-surface={surface}>
            <ReqoreButton {...props} fluid badge={BADGES}>
              {label}
            </ReqoreButton>
          </div>
        ))}
      </ReqoreControlGroup>
      <ReqorePanel
        data-surface='a red title bar'
        customTheme={{ main: '#ff0000' }}
        label='Orders'
        badge={3}
        flat
      />
      <ReqorePanel
        data-surface={`a title drawn as a link on the ${theme} theme`}
        label='Panel title as a link'
        labelProps={{ as: 'a', href: '#' } as React.HTMLAttributes<HTMLAnchorElement>}
        badge={[10, 0]}
        flat
      />
      <div data-surface={`a data view on the ${theme} theme`}>
        <ReqoreDataView showTypes data={{ order: 'SO-1042', paid: true, items: 3 }} />
      </div>
      <div data-surface={`a key-value table on the ${theme} theme`}>
        <ReqoreKeyValueTable
          data={{ status: 'Shipped', channel: 'Web' }}
          valueRenderer={({ value }) => (
            <ReqoreTag
              minimal
              intent={value === 'Shipped' ? 'success' : undefined}
              label={String(value)}
            />
          )}
        />
      </div>
    </ReqoreControlGroup>
  );
};

export const MinimalTagsReadOnEverySurface: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders minimal tags of every kind (no colour, each intent, a grey one, a colour of their own) on the dark ' +
          'page, on a light panel, on a white, a light, a blue, an intent, a muted, an amber and a brown button (as ' +
          'badges), on a red title bar and a title drawn as a link (as badges), in a data view and in a key-value ' +
          'table. Each takes its words and its wash from the surface it sits on: its words reach 4.5:1 against its ' +
          'chip, and its chip stands apart from the surface. A minimal tag coloured transparent draws no wash. ' +
          'The muted button, a translucent grey over the dark page, draws its own words light, reaching 4.5:1 too.',
      },
    },
  },
  render: () => <MinimalTagSurfaces theme='dark' />,
  play: async ({ canvasElement }) => expectMinimalTagsOnEverySurface(canvasElement),
};

export const MinimalTagsReadOnEverySurfaceLight: Story = {
  args: { mainTheme: '#ffffff' } as Story['args'],
  parameters: {
    docs: {
      description: {
        story:
          'Renders the same minimal tags on a light theme: on the white page, on a dark panel, on a white, a dark, a ' +
          'blue, an intent, a muted, an amber and a brown button (as badges), on a red title bar and a title drawn as a ' +
          'link (as badges), in a data view and in a key-value table. Each takes its words and its wash from the ' +
          'surface it sits on: dark words in a coloured tag are a dark shade of its colour, and every tag reaches ' +
          '4.5:1 against its chip and stands apart from its surface. A minimal tag coloured transparent draws no wash. ' +
          'The muted button, a translucent grey over the white page, draws its own words dark, reaching 4.5:1 too.',
      },
    },
  },
  render: () => <MinimalTagSurfaces theme='light' />,
  play: async ({ canvasElement }) => expectMinimalTagsOnEverySurface(canvasElement),
};

/** A state drawn as a dot and a word: a small dot, the tag's own gap, then its label. */
const FLUSH_DOT = { icon: 'CircleFill', size: '8px' } as const;

const flushRows = (flush: boolean) => [
  { key: 'name', label: 'Name', content: 'nightly-export' },
  {
    key: 'state',
    label: 'State',
    content: (
      <ReqoreTag
        className='state-tag'
        appearance='text'
        flush={flush}
        intent='success'
        label='Healthy'
        leftIconProps={FLUSH_DOT}
      />
    ),
  },
  {
    key: 'owner',
    label: 'Owner',
    content: <ReqoreTag className='owner-tag' appearance='text' flush={flush} label='Operations' />,
  },
];

/** The box the words of a node draw, not the box around them. */
const wordsBox = (element: Element, words: string) => {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    if (walker.currentNode.textContent?.includes(words)) {
      const range = document.createRange();
      range.selectNodeContents(walker.currentNode);
      return range.getBoundingClientRect();
    }
  }
  throw new Error(`no words "${words}" in ${element.className}`);
};

/**
 * In a flush list, the dot and every word start on the values' edge (the name's first letter), and a
 * tag is as tall as a line of words. The dot is 8px, the tag's own gap from its label.
 */
const expectFlushOnTheValuesEdge = async (list: Element) => {
  const edge = Math.round(wordsBox(list.querySelector('[data-key="name"] dd')!, 'nightly').left);
  const state = list.querySelector<HTMLElement>('.state-tag')!;
  // the dot's own 8px box, which holds nothing else (the circle is drawn a little inside it)
  const dot = state.querySelector('.reqore-tag-key-content')!.getBoundingClientRect();
  await expect(Math.round(state.getBoundingClientRect().left)).toBe(edge);
  await expect(Math.round(dot.left)).toBe(edge);
  await expect(Math.round(dot.width)).toBe(8);
  const healthy = wordsBox(state, 'Healthy');
  await expect(Math.round(healthy.left - dot.right)).toBe(TAG_HORIZONTAL_PADDING_FROM_SIZE.normal);
  const owner = list.querySelector<HTMLElement>('.owner-tag')!;
  await expect(Math.round(wordsBox(owner, 'Operations').left)).toBe(edge);
  // a line of words: no taller than the words' own line, nothing above or below them
  for (const tag of [state, owner]) {
    const words = tag.querySelector('.reqore-tag-content > *')!.getBoundingClientRect();
    await expect(Math.round(tag.getBoundingClientRect().height)).toBe(Math.round(words.height));
  }
};

export const FlushTextOnAColumnEdge: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Renders a state (a small dot and a word) and a word as `appearance='text'` tags in a list's value column, first with `flush`, then without. Flush, the dot and the words start on the values' edge like the plain value above them, the dot 8px and the tag's own 6px gap from its word, and each tag is as tall as its line of words. Without `flush`, each tag keeps its inset and its height.",
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical gapSize='big'>
      <ReqoreDescriptionList
        className='flush-list'
        label='Flush'
        flat
        uppercaseLabels={false}
        labelWidth='120px'
        style={{ width: 420 }}
        items={flushRows(true)}
      />
      <ReqoreDescriptionList
        className='inset-list'
        label='Without flush'
        flat
        uppercaseLabels={false}
        labelWidth='120px'
        style={{ width: 420 }}
        items={flushRows(false)}
      />
    </ReqoreControlGroup>
  ),
  play: async ({ canvasElement }) => {
    const flushList = canvasElement.querySelector('.flush-list')!;
    await expectFlushOnTheValuesEdge(flushList);
    // without flush, the tag's inset puts the dot past the edge, and the tag is taller than its words
    const inset = canvasElement.querySelector('.inset-list')!;
    const edge = Math.round(wordsBox(inset.querySelector('[data-key="name"] dd')!, 'nightly').left);
    const insetState = inset.querySelector<HTMLElement>('.state-tag')!;
    await expect(
      Math.round(
        insetState.querySelector('.reqore-tag-key-content .reqore-icon')!.getBoundingClientRect().left
      )
    ).toBeGreaterThan(edge);
    await expect(insetState.getBoundingClientRect().height).toBeGreaterThan(
      flushList.querySelector<HTMLElement>('.state-tag')!.getBoundingClientRect().height
    );
  },
};

export const FlushTextOnAPhone: Story = {
  tags: ['touch'],
  globals: PHONE_STORY.globals,
  parameters: {
    ...PHONE_STORY.parameters,
    docs: {
      description: {
        story:
          "Renders the same flush state and word in a list that puts each label above its value across a phone's width (390px). The dot and the words start on the edge the labels and the plain value start on.",
      },
    },
  },
  render: () => (
    <ReqoreDescriptionList
      className='flush-list'
      label='Export'
      flat
      uppercaseLabels={false}
      stackBelow={480}
      items={flushRows(true)}
    />
  ),
  play: async ({ canvasElement }) => {
    const list = canvasElement.querySelector('.flush-list')!;
    await waitFor(() =>
      expect(list.querySelector('.reqore-description-list-body')).toHaveAttribute(
        'data-stacked',
        'true'
      )
    );
    await expectFlushOnTheValuesEdge(list);
    // stacked, the values' edge is the labels' edge too
    const label = wordsBox(list.querySelector('[data-key="state"] dt')!, 'State');
    await expect(
      Math.round(list.querySelector('.state-tag')!.getBoundingClientRect().left)
    ).toBe(Math.round(label.left));
  },
};

const CUT_EXAMPLE = 'https://host/webhooks/payment-notifications';

/* A host that tells a cut label from a whole one: it measures the element labelRef gives it and,
   where the label is cut, says so beside the tag and offers the whole label in its tooltip. */
const MeasuredTag = ({
  label,
  truncate,
}: Pick<IReqoreTagProps, 'truncate'> & { label: string }) => {
  const labelRef = useRef<HTMLSpanElement>(null);
  const [cut, setCut] = useState<boolean>();

  // measured once a label is drawn: what it decides changes no width, so nothing measures again
  useLayoutEffect(() => {
    const element = labelRef.current;

    setCut(element ? element.scrollWidth > element.clientWidth + 1 : undefined);
  }, [label, truncate]);

  return (
    <ReqoreControlGroup className='story-measured' verticalAlign='center'>
      <ReqoreTag
        label={label}
        maxWidth='180px'
        truncate={truncate}
        labelRef={labelRef}
        tooltip={cut ? label : undefined}
      />
      <ReqoreP size='small' className='story-verdict'>
        {cut === undefined ? '' : cut ? 'Cut: the whole label is in its tooltip' : 'Whole'}
      </ReqoreP>
    </ReqoreControlGroup>
  );
};

export const AHostKnowsWhenALabelIsCut: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders three tags capped at 180px: a short label, a long one cut at its end and the same cut in its middle. The page measures each through `labelRef` and writes beside it whether the label is whole or cut; a cut label offers the whole one in its tooltip.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical>
      <MeasuredTag label='Orders' />
      <MeasuredTag label={CUT_EXAMPLE} />
      <MeasuredTag label={CUT_EXAMPLE} truncate='middle' />
    </ReqoreControlGroup>
  ),
  play: async ({ canvasElement }) => {
    const verdicts = () =>
      Array.from(canvasElement.querySelectorAll('.story-verdict')).map((p) => p.textContent);

    await waitFor(() =>
      expect(verdicts()).toEqual([
        'Whole',
        'Cut: the whole label is in its tooltip',
        'Cut: the whole label is in its tooltip',
      ])
    );
  },
};

const TAP_AREA_TAG_LABELS = ['orders-db', 'billing-api'];

/**
 * A compact list's tags, each with Edit and Remove, and a filter's tag with its remove cross, with a
 * finger's area (`tapArea`, `removeTapArea`) or without one.
 */
const TagsWithActions = ({ withArea }: { withArea: boolean }) => (
  <ReqoreControlGroup
    vertical
    gapSize='big'
    className={withArea ? 'tags-with-area' : 'tags-without-area'}
  >
    {TAP_AREA_TAG_LABELS.map((label, index) => (
      <ReqoreTag
        key={label}
        label={label}
        labelKey={index === 0 ? 'db' : undefined}
        actions={[
          { icon: 'EditLine', tooltip: 'Edit', onClick: noop, tapArea: withArea || undefined },
          {
            icon: 'DeleteBinLine',
            tooltip: 'Remove',
            intent: 'danger',
            onClick: noop,
            tapArea: withArea || undefined,
          },
        ]}
      />
    ))}
    <ReqoreTag
      label='failed'
      labelKey='status'
      onRemoveClick={noop}
      removeTapArea={withArea || undefined}
    />
  </ReqoreControlGroup>
);

export const ActionsTakeAFingersTapOnAPhone: Story = {
  tags: ['touch'],
  globals: PHONE_STORY.globals,
  parameters: {
    ...PHONE_STORY.parameters,
    docs: {
      description: {
        story:
          "Renders, on a phone (390px), two tags, the first a key/value tag, each with an Edit and a Remove action that has a finger's area (`tapArea`, 44px each way), and a filter's key/value tag whose remove cross has one (`removeTapArea`); then the same list without them. The actions and the cross are drawn at their own size and the key keeps the tag's corners; a finger that lands just above, below or past the end of one still reaches it, past the area it does not.",
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical gapSize='huge' style={{ padding: 24 }}>
      <TagsWithActions withArea />
      <TagsWithActions withArea={false} />
    </ReqoreControlGroup>
  ),
  play: async ({ canvasElement }) => {
    await withTouchScreen(async (touch) => {
      const withArea = await waitFor(() => {
        const found = canvasElement.querySelectorAll<HTMLElement>('.tags-with-area .reqore-tag-action');
        expect(found).toHaveLength(TAP_AREA_TAG_LABELS.length * 2);
        return found;
      });
      const without = canvasElement.querySelectorAll<HTMLElement>(
        '.tags-without-area .reqore-tag-action'
      );
      await expect(without).toHaveLength(withArea.length);
      const cross = canvasElement.querySelector<HTMLElement>('.tags-with-area .reqore-tag-remove')!;
      const crossWithout = canvasElement.querySelector<HTMLElement>(
        '.tags-without-area .reqore-tag-remove'
      )!;

      for (const [control, twinControl] of [
        ...Array.from(withArea).map((action, index) => [action, without[index]]),
        [cross, crossWithout],
      ]) {
        // drawn as its twin without the area: the area is not drawn, nor does it take room
        const box = control.getBoundingClientRect();
        const twin = twinControl.getBoundingClientRect();
        await expect(Math.abs(box.width - twin.width)).toBeLessThan(0.5);
        await expect(Math.abs(box.height - twin.height)).toBeLessThan(0.5);
      }

      // under a coarse pointer the tag no longer clips, and its key's surface keeps the tag's round corners
      if (window.matchMedia('(pointer: coarse)').matches) {
        for (const keyed of [
          canvasElement.querySelector<HTMLElement>('.tags-with-area .reqore-tag')!,
          cross.closest<HTMLElement>('.reqore-tag')!,
        ]) {
          const key = keyed.querySelector<HTMLElement>('.reqore-tag-key-content')!;
          await expect(getComputedStyle(keyed).overflow).toBe('visible');
          await expect(getComputedStyle(key).borderTopLeftRadius).toBe(
            getComputedStyle(keyed).borderTopLeftRadius
          );
        }
      }

      // the area is a touch screen's: where the browser is not one, there is nothing to reach
      if (!touch.real) {
        return;
      }

      for (const [index, action] of Array.from(withArea).entries()) {
        await expectTapAreaBeside(action, 'top');
        await expectTapAreaBeside(action, 'bottom');
        await expect(tapBesideReaches(without[index], 'top', 4)).toBe(false);
      }
      await expectTapAreaBeside(withArea[1], 'right');
      await expectTapAreaBeside(cross, 'top');
      await expectTapAreaBeside(cross, 'bottom');
      await expectTapAreaBeside(cross, 'right');
      await expect(tapBesideReaches(crossWithout, 'top', 4)).toBe(false);
    });
  },
};
