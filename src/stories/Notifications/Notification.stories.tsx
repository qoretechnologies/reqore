import { StoryObj } from '@storybook/react';
import { noop } from 'lodash';
import { useState } from 'react';
import { expect, fireEvent, waitFor } from 'storybook/test';
import { _testsWaitForText } from '../../../__tests__/utils';
import ReqoreNotification from '../../components/Notifications/notification';
import { TSizes } from '../../constants/sizes';
import { sleep } from '../../helpers/utils';
import { ReqoreCallout, ReqoreTag } from '../../index';
import { StoryMeta } from '../utils';
import { IDragPointerOptions, dragPointer } from '../utils/pointer';
import { PHONE_STORY } from '../utils/touchScreen';
import { Backdrop, DANGER, Grid, Row, SAMPLES, STATIC, sampleProps } from './samples';

/*
 * One notification, every way it can be configured: each story is a review
 * grid for one axis (intent, surface, content, actions, size, timer, padding,
 * width, theme) with the long form beside the one-line `compact` form.
 */
const meta = {
  title: 'Other/Notifications/Item',
  component: ReqoreNotification,
} as StoryMeta<typeof ReqoreNotification>;

export default meta;
type Story = StoryObj<typeof meta>;

const countNotifications = () => document.querySelectorAll('.reqore-notification').length;

/** Every action has an outline of its own on all four sides. */
const expectActionsHaveAnEdge = () => {
  const actions = Array.from(
    document.querySelectorAll<HTMLElement>('.reqore-notification-actions button')
  );
  expect(actions.length).toBeGreaterThan(0);

  for (const action of actions) {
    const { borderTopWidth, borderBottomWidth, borderLeftWidth, borderRightWidth, borderTopStyle } =
      getComputedStyle(action);
    expect([borderTopWidth, borderRightWidth, borderBottomWidth, borderLeftWidth]).toEqual(
      Array(4).fill('1px')
    );
    expect(borderTopStyle).toBe('solid');
  }
};

export const Intents: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Every intent — info, success, warning, danger, pending, muted — and one with none, in the long form and the compact pill. The surface stays neutral; the intent is the bloom behind the icon, the icon itself, the timer line, and the colour of the shadow the toast throws. Its actions stay quiet.',
      },
    },
  },
  render: () => (
    <Grid columns={2}>
      {SAMPLES.map((sample) => (
        <Row key={sample.key} label={sample.intent ?? 'no intent'}>
          <ReqoreNotification {...STATIC} duration={90000} {...sampleProps(sample)} />
        </Row>
      ))}
      {SAMPLES.map((sample) => (
        <Row key={`${sample.key}-compact`} label={`${sample.intent ?? 'no intent'} · compact`}>
          <ReqoreNotification {...STATIC} {...sampleProps(sample, true)} />
        </Row>
      ))}
    </Grid>
  ),
  play: async () => {
    await waitFor(() => expect(countNotifications()).toBe(SAMPLES.length * 2));
    expect(document.querySelectorAll('.reqore-notification-compact')).toHaveLength(SAMPLES.length);
  },
};

const SURFACES: { label: string; props: Partial<typeof DANGER> }[] = [
  { label: 'default · flat, raised, translucent', props: {} },
  { label: 'opaque', props: { opaque: true } },
  { label: 'minimal', props: { minimal: true } },
  { label: 'blur 0', props: { blur: 0 } },
  { label: 'raised false', props: { raised: false } },
  { label: 'flat false · border, ring', props: { flat: false } },
  { label: 'flat false · raised false', props: { flat: false, raised: false } },
  { label: 'flat false · opaque', props: { flat: false, opaque: true } },
];

export const Surfaces: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'The surface flags over a busy backdrop, long form beside compact: the default (flat, raised, translucent glass — every surface floats on a contact shadow plus a wide ambient one), opaque, minimal (no surface), blur off, raised off, flat off (hairline border, faint intent ring), and their combinations.',
      },
    },
  },
  render: () => (
    <Backdrop>
      <Grid columns={2} style={{ padding: 0 }}>
        {SURFACES.map(({ label, props }) => (
          <Row key={label} label={label}>
            <ReqoreNotification {...STATIC} duration={90000} {...sampleProps(DANGER)} {...props} />
            <ReqoreNotification {...STATIC} {...sampleProps(DANGER, true)} {...props} />
          </Row>
        ))}
      </Grid>
    </Backdrop>
  ),
  play: async () => {
    await waitFor(() => expect(countNotifications()).toBe(SURFACES.length * 2));
  },
};

export const Inline: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'A notification that sits in the page rather than over it: `lift={false}` keeps the glass, the icon tile, the ring and the raised edge and throws no drop shadow and no coloured light, so a card in a ticket thread or a banner in a panel does not hover, and a stack of them does not pile up glows. Every intent, lifted beside inline, long form and compact.',
      },
    },
  },
  render: () => (
    <Grid columns={2}>
      {SAMPLES.map((sample) => (
        <Row key={sample.key} label={`${sample.intent ?? 'no intent'} · lifted (default)`}>
          <ReqoreNotification {...STATIC} duration={90000} {...sampleProps(sample)} />
          <ReqoreNotification {...STATIC} {...sampleProps(sample, true)} />
        </Row>
      ))}
      {SAMPLES.map((sample) => (
        <Row key={`${sample.key}-inline`} label={`${sample.intent ?? 'no intent'} · lift false`}>
          <ReqoreNotification {...STATIC} duration={90000} {...sampleProps(sample)} lift={false} />
          <ReqoreNotification {...STATIC} {...sampleProps(sample, true)} lift={false} />
        </Row>
      ))}
    </Grid>
  ),
  play: async () => {
    await waitFor(() => expect(countNotifications()).toBe(SAMPLES.length * 4));
    const all = Array.from(document.querySelectorAll<HTMLElement>('.reqore-notification'));
    const lifted = all.slice(0, SAMPLES.length * 2);
    const inline = all.slice(SAMPLES.length * 2);
    for (const el of lifted) {
      expect(getComputedStyle(el).boxShadow).toContain('0px 2px 6px -1px');
    }
    for (const el of inline) {
      const shadow = getComputedStyle(el).boxShadow;
      expect(shadow).not.toContain('0px 2px 6px -1px');
      expect(shadow).not.toContain('0px 18px 36px -12px');
      expect(shadow).toContain('inset');
    }
  },
};

export const Content: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'What goes inside: a title alone, a body alone, both, a long body that wraps, a React node as the body, a custom icon, a custom icon colour, no icon at all, the icon without its tile — and the compact pill with a bold lead-in, with a body only, with a tiled icon, and with no icon (the text takes the room the icon would have).',
      },
    },
  },
  render: () => (
    <Grid columns={2}>
      <Row label='title only'>
        <ReqoreNotification {...STATIC} intent='success' title='Saved' />
      </Row>
      <Row label='content only'>
        <ReqoreNotification {...STATIC} intent='info' content='Your draft was restored.' />
      </Row>
      <Row label='title and content'>
        <ReqoreNotification {...STATIC} {...sampleProps(SAMPLES[0])} actions={undefined} />
      </Row>
      <Row label='long content'>
        <ReqoreNotification
          {...STATIC}
          intent='warning'
          title='Schema drift'
          content='Three fields on the customer table changed upstream since the last import: email is now nullable, created_at gained a timezone, and loyalty_tier is a new enum with five members. Nothing was written; review the diff before the nightly job runs.'
        />
      </Row>
      <Row label='react node content'>
        <ReqoreNotification
          {...STATIC}
          intent='success'
          title='Tagged'
          content={
            <ReqoreTag
              size='small'
              label='v3.2.0'
              icon='PriceTag3Line'
              effect={{ gradient: { colors: { 0: '#a11c58', 100: '#ff47a3' } } }}
            />
          }
        />
      </Row>
      <Row label='custom icon'>
        <ReqoreNotification
          {...STATIC}
          intent='info'
          icon='Rocket2Line'
          title='Launching'
          content='The release is rolling out to eu-west.'
        />
      </Row>
      <Row label='custom icon colour'>
        <ReqoreNotification
          {...STATIC}
          icon='Rocket2Line'
          iconColor='#ff47a3'
          title='Launching'
          content='No intent, a pink rocket.'
        />
      </Row>
      <Row label='no icon, no intent'>
        <ReqoreNotification {...STATIC} title='Heads up' content='Nothing to point at.' />
      </Row>
      <Row label='iconHasBackground false'>
        <ReqoreNotification {...STATIC} {...sampleProps(DANGER)} iconHasBackground={false} />
      </Row>
      <Row label='compact · title and content'>
        <ReqoreNotification
          {...STATIC}
          compact
          intent='success'
          title='Deployed'
          content='order-sync is live'
        />
      </Row>
      <Row label='compact · content only'>
        <ReqoreNotification {...STATIC} compact intent='info' content='Copied to clipboard' />
      </Row>
      <Row label='compact · no icon'>
        <ReqoreNotification {...STATIC} compact content='Copied to clipboard' />
      </Row>
      <Row label='compact · iconHasBackground'>
        <ReqoreNotification
          {...STATIC}
          compact
          iconHasBackground
          intent='warning'
          content='Quota at 90%'
        />
      </Row>
    </Grid>
  ),
  play: async () => {
    await waitFor(() => expect(countNotifications()).toBe(13));
  },
};

export const Actions: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Actions are minimal, compact buttons with an outline, so each one reads as a button on the notification, quiet unless an action sets its own intent: a failure toast\'s actions are not red. One, two and three (they wrap), with an icon, with an intent of its own, one that leaves the notification open (`closeOnClick: false`), a notification with no close, one that is clickable as a whole. The compact pill never shows actions — it answers to a click on itself and to its close — so the pill rows here are clickable, without a close, without an icon, and with neither: a pill is symmetric, the icon sits as far from its end as the close from its own, and an end without a control gives the text the same inset.',
      },
    },
  },
  render: () => (
    <Grid columns={2}>
      <Row label='one action'>
        <ReqoreNotification {...STATIC} {...sampleProps(SAMPLES[0])} />
      </Row>
      <Row label='two actions'>
        <ReqoreNotification {...STATIC} {...sampleProps(DANGER)} />
      </Row>
      <Row label='three actions'>
        <ReqoreNotification
          {...STATIC}
          {...sampleProps(DANGER)}
          actions={[
            { label: 'Retry now', icon: 'RefreshLine' },
            { label: 'Show log' },
            { label: 'Open connection', icon: 'ExternalLinkLine' },
          ]}
        />
      </Row>
      <Row label='action with its own intent'>
        <ReqoreNotification
          {...STATIC}
          {...sampleProps(SAMPLES[1])}
          actions={[{ label: 'Roll back', intent: 'danger', icon: 'ArrowGoBackLine' }]}
        />
      </Row>
      <Row label='closeOnClick false'>
        <ReqoreNotification
          {...STATIC}
          {...sampleProps(SAMPLES[4])}
          actions={[{ label: 'Details', closeOnClick: false, onClick: noop }]}
        />
      </Row>
      <Row label='no close'>
        <ReqoreNotification {...sampleProps(SAMPLES[2])} onFinish={noop} />
      </Row>
      <Row label='clickable'>
        <ReqoreNotification {...STATIC} {...sampleProps(SAMPLES[0])} actions={undefined} onClick={noop} />
      </Row>
      <Row label='compact · clickable (no actions by design)'>
        <ReqoreNotification {...STATIC} {...sampleProps(SAMPLES[1], true)} onClick={noop} />
      </Row>
      <Row label='compact · no close'>
        <ReqoreNotification {...sampleProps(SAMPLES[0], true)} onFinish={noop} />
      </Row>
      <Row label='compact · no icon'>
        <ReqoreNotification {...STATIC} {...sampleProps(SAMPLES[6], true)} />
      </Row>
      <Row label='compact · no icon, no close'>
        <ReqoreNotification {...sampleProps(SAMPLES[6], true)} onFinish={noop} />
      </Row>
      <Row label='compact · icon, no close'>
        <ReqoreNotification {...sampleProps(SAMPLES[1], true)} onFinish={noop} />
      </Row>
    </Grid>
  ),
  play: async () => {
    await waitFor(() => expect(countNotifications()).toBe(12));
    // A pill is symmetric: the icon's box sits as far from its end as the close
    // does from its end, and an end without a control gives the text the same inset.
    const pills = Array.from(document.querySelectorAll<HTMLElement>('.reqore-notification-compact'));
    const both = pills.find((el) => el.querySelector('.reqore-notification-icon') && el.querySelector('.reqore-notification-close'))!;
    const iconGlyph = both.querySelector('.reqore-notification-icon svg')!.getBoundingClientRect();
    const closeGlyph = both.querySelector('.reqore-notification-close svg')!.getBoundingClientRect();
    const pill = both.getBoundingClientRect();
    expect(Math.abs(iconGlyph.left - pill.left - (pill.right - closeGlyph.right))).toBeLessThan(2);
    const bare = pills.find((el) => !el.querySelector('.reqore-notification-icon') && !el.querySelector('.reqore-notification-close'))!;
    const text = bare.querySelector('.reqore-notification-content')!.getBoundingClientRect();
    const bareBox = bare.getBoundingClientRect();
    expect(Math.round(text.left - bareBox.left)).toBe(Math.round(bareBox.right - text.right));
    expect(document.querySelectorAll('.reqore-notification-actions button')).toHaveLength(9);
    expectActionsHaveAnEdge();
    expect(document.querySelectorAll('.reqore-notification-compact .reqore-notification-actions')).toHaveLength(0);
  },
};

export const ActionsOnAPhone: Story = {
  ...PHONE_STORY,
  parameters: {
    ...PHONE_STORY.parameters,
    docs: {
      description: {
        story:
          'Renders a notification with two actions on each surface (default, bordered, minimal, opaque, not lifted) at a phone width. Every action has an outline, so it reads as a button on all of them.',
      },
    },
  },
  render: () => (
    <Grid columns={1}>
      {[{}, { flat: false }, { minimal: true }, { opaque: true }, { lift: false }].map(
        (surface, index) => (
          <ReqoreNotification key={index} {...STATIC} {...sampleProps(DANGER)} {...surface} />
        )
      )}
    </Grid>
  ),
  play: async () => {
    await waitFor(() => expect(countNotifications()).toBe(5));
    expectActionsHaveAnEdge();
  },
};

const SIZES: TSizes[] = ['tiny', 'small', 'normal', 'big', 'huge'];

export const Sizes: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Tiny to huge, long form and compact: padding, the icon tile, the text, the buttons and the timer line all follow `size`.',
      },
    },
  },
  render: () => (
    <Grid columns={2}>
      {SIZES.map((size) => (
        <Row key={size} label={size}>
          <ReqoreNotification {...STATIC} duration={90000} size={size} {...sampleProps(DANGER)} />
        </Row>
      ))}
      {SIZES.map((size) => (
        <Row key={`${size}-compact`} label={`${size} · compact`}>
          <ReqoreNotification {...STATIC} size={size} {...sampleProps(DANGER, true)} />
        </Row>
      ))}
    </Grid>
  ),
  play: async () => {
    await waitFor(() => expect(countNotifications()).toBe(SIZES.length * 2));
  },
};

export const Timer: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'The line along the bottom drains over the duration; hovering holds it and the timer. Five and fifteen seconds, the line hidden with `showProgress={false}`, the compact pill (no line unless asked for it), `pauseOnHover={false}`, and a pending one that never ends.',
      },
    },
  },
  render: () => (
    <Grid columns={2}>
      <Row label='5 s'>
        <ReqoreNotification {...STATIC} duration={5000} {...sampleProps(SAMPLES[1])} />
      </Row>
      <Row label='15 s'>
        <ReqoreNotification {...STATIC} duration={15000} {...sampleProps(DANGER)} />
      </Row>
      <Row label='showProgress false'>
        <ReqoreNotification
          {...STATIC}
          duration={15000}
          showProgress={false}
          {...sampleProps(SAMPLES[2])}
        />
      </Row>
      <Row label='pauseOnHover false'>
        <ReqoreNotification
          {...STATIC}
          duration={15000}
          pauseOnHover={false}
          {...sampleProps(SAMPLES[0])}
        />
      </Row>
      <Row label='compact · 15 s (no line)'>
        <ReqoreNotification {...STATIC} duration={15000} {...sampleProps(SAMPLES[1], true)} />
      </Row>
      <Row label='compact · showProgress'>
        <ReqoreNotification
          {...STATIC}
          duration={15000}
          showProgress
          {...sampleProps(SAMPLES[1], true)}
        />
      </Row>
      <Row label='pending'>
        <ReqoreNotification {...STATIC} {...sampleProps(SAMPLES[4])} />
      </Row>
    </Grid>
  ),
  play: async () => {
    await waitFor(() => expect(countNotifications()).toBe(7));
    expect(document.querySelectorAll('.reqore-notification-progress')).toHaveLength(4);
    // Hovering holds the line (the runner neutralises CSS animations, so the
    // held state is read from the element, not from its play state).
    const first = document.querySelector<HTMLElement>('.reqore-notification')!;
    const progress = () => first.querySelector('.reqore-notification-progress')!;
    // React derives enter / leave from over / out; a bare mouseenter never reaches it.
    fireEvent.mouseOver(first);
    await waitFor(() => expect(progress()).toHaveAttribute('data-paused'));
    fireEvent.mouseOut(first);
    await waitFor(() => expect(progress()).not.toHaveAttribute('data-paused'));
  },
};

export const Padding: Story = {
  parameters: {
    docs: {
      description: {
        story:
          '`padded` (`true`, `false`, `horizontal`, `vertical`) and `paddingSize` (defaults to `size`), long form and compact. With no padding under them the actions keep a gap to the bottom edge, as large as the one over them.',
      },
    },
  },
  render: () => (
    <Grid columns={2}>
      {(
        [
          ['padded false', { padded: false }],
          ['horizontal', { padded: 'horizontal' }],
          ['vertical', { padded: 'vertical' }],
          ['paddingSize small', { paddingSize: 'small' }],
          ['paddingSize big', { paddingSize: 'big' }],
        ] as const
      ).map(([label, props]) => (
        <Row key={label} label={label}>
          <ReqoreNotification {...STATIC} {...sampleProps(SAMPLES[0])} {...props} />
          <ReqoreNotification {...STATIC} {...sampleProps(SAMPLES[0], true)} {...props} />
        </Row>
      ))}
    </Grid>
  ),
  play: async () => {
    await waitFor(() => expect(countNotifications()).toBe(10));

    const gapsOf = (notification: Element) => {
      const actions = notification.querySelector('.reqore-notification-actions')!;
      const box = actions.getBoundingClientRect();

      return {
        above: box.top - actions.previousElementSibling!.getBoundingClientRect().bottom,
        below: notification.getBoundingClientRect().bottom - box.bottom,
      };
    };
    const [none, horizontal] = Array.from(
      document.querySelectorAll('.reqore-notification:not(.reqore-notification-compact)')
    ).map(gapsOf);

    for (const { above, below } of [none, horizontal]) {
      await expect(above).toBeGreaterThan(0);
      await expect(Math.abs(below - above)).toBeLessThanOrEqual(1);
    }
  },
};

export const Fluid: Story = {
  parameters: {
    docs: {
      description: {
        story:
          '`fluid` takes the width of its container (here 640px) instead of the 400px a notification has on its own; the compact pill stretches too.',
      },
    },
  },
  render: () => (
    <div style={{ width: 640, padding: 12, display: 'flex', flexFlow: 'column', gap: 12 }}>
      <ReqoreNotification {...STATIC} fluid duration={90000} {...sampleProps(DANGER)} />
      <ReqoreNotification {...STATIC} fluid {...sampleProps(DANGER, true)} />
      <ReqoreNotification {...STATIC} {...sampleProps(DANGER, true)} />
    </div>
  ),
  play: async () => {
    await waitFor(() => expect(countNotifications()).toBe(3));
    // Both fluid ones fill the column (the canvas may be narrower than 640px).
    // Measured once the entrance spring has settled — it starts at scale 0.9.
    const [wide, pill, own] = Array.from(document.querySelectorAll<HTMLElement>('.reqore-notification'));
    const settled = (el: HTMLElement) =>
      Math.round(el.getBoundingClientRect().width) === Math.round(parseFloat(getComputedStyle(el).width));
    await waitFor(() => expect([wide, pill, own].every(settled)).toBe(true), { timeout: 3000 });
    const column = Math.round(wide.parentElement!.getBoundingClientRect().width) - 24;
    expect(Math.round(wide.getBoundingClientRect().width)).toBe(column);
    expect(Math.round(pill.getBoundingClientRect().width)).toBe(column);
    expect(own.getBoundingClientRect().width).toBeLessThan(column);
  },
};

export const Theming: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'A custom theme (a light surface, so the icon colour deepens instead of lifting), a gradient `effect` on the surface, and a glow effect — the notification is a `StyledEffect`, so the whole effect system applies.',
      },
    },
  },
  render: () => (
    <Backdrop>
      <Grid columns={2} style={{ padding: 0 }}>
        <Row label='customTheme main #f4f4f4'>
          <ReqoreNotification
            {...STATIC}
            customTheme={{ main: '#f4f4f4' }}
            duration={90000}
            {...sampleProps(SAMPLES[1])}
          />
          <ReqoreNotification
            {...STATIC}
            customTheme={{ main: '#f4f4f4' }}
            {...sampleProps(SAMPLES[1], true)}
          />
        </Row>
        <Row label='effect gradient'>
          <ReqoreNotification
            {...STATIC}
            duration={90000}
            effect={{ gradient: { colors: { 0: '#2b1055', 100: '#7597de' }, direction: 'to right' } }}
            {...sampleProps(SAMPLES[0])}
          />
          <ReqoreNotification
            {...STATIC}
            effect={{ gradient: { colors: { 0: '#2b1055', 100: '#7597de' }, direction: 'to right' } }}
            {...sampleProps(SAMPLES[0], true)}
          />
        </Row>
        <Row label='effect glow'>
          <ReqoreNotification
            {...STATIC}
            duration={90000}
            effect={{ glow: { color: 'danger', blur: 24, size: 2, opacity: 0.5 } }}
            {...sampleProps(DANGER)}
          />
          <ReqoreNotification
            {...STATIC}
            effect={{ glow: { color: 'danger', blur: 24, size: 2, opacity: 0.5 } }}
            {...sampleProps(DANGER, true)}
          />
        </Row>
      </Grid>
    </Backdrop>
  ),
  play: async () => {
    await waitFor(() => expect(countNotifications()).toBe(6));
  },
};

export const LightTheme: Story = {
  args: { mainTheme: '#f4f4f4' } as Story['args'],
  parameters: {
    docs: {
      description: {
        story:
          'The whole app on a light theme: text darkens, the icon colours deepen instead of lifting, the raised highlight and the frost still read.',
      },
    },
  },
  render: Intents.render,
  play: Intents.play,
};

const COLUMNS: { label: string; props: Partial<typeof DANGER> }[] = [
  { label: 'default', props: {} },
  { label: 'raised false', props: { raised: false } },
  { label: 'flat false', props: { flat: false } },
  { label: 'flat false · raised false', props: { flat: false, raised: false } },
];

export const Matrix: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'The full grid for a thorough look: every intent down the side; across, the long form and the compact pill, each as the default, with `raised` off, with `flat` off, and with both off.',
      },
    },
  },
  render: () => (
    <Grid columns={COLUMNS.length * 2}>
      {SAMPLES.flatMap((sample) => [
        ...COLUMNS.map(({ label, props }) => (
          <Row key={`${sample.key}-${label}`} label={`${sample.intent ?? 'none'} · ${label}`}>
            <ReqoreNotification {...STATIC} duration={90000} {...sampleProps(sample)} {...props} />
          </Row>
        )),
        ...COLUMNS.map(({ label, props }) => (
          <Row
            key={`${sample.key}-${label}-compact`}
            label={`${sample.intent ?? 'none'} · compact · ${label}`}
          >
            <ReqoreNotification {...STATIC} {...sampleProps(sample, true)} {...props} />
          </Row>
        )),
      ])}
    </Grid>
  ),
  play: async () => {
    await waitFor(() => expect(countNotifications()).toBe(SAMPLES.length * COLUMNS.length * 2));
  },
};

/* Swipe-to-dismiss. The toast follows the finger sideways and closes past 18% of its width
   or with a flick; a shorter pull springs back. The stories drive it with real pointer events
   (`dragPointer`) and assert inside `waitFor`. One story is captured held mid-swipe; the
   others end on a dismissed or a resting toast and are play-only. */
const SwipeDemo = ({
  swipeToDismiss = true,
  duration,
}: {
  swipeToDismiss?: boolean;
  duration?: number;
}) => {
  const [open, setOpen] = useState(true);

  return (
    <Backdrop>
      {open ? (
        <ReqoreNotification
          {...sampleProps(SAMPLES[1])}
          duration={duration}
          onFinish={noop}
          swipeToDismiss={swipeToDismiss}
          onClose={() => setOpen(false)}
        />
      ) : (
        <ReqoreCallout intent='success' label='Dismissed by a swipe' />
      )}
    </Backdrop>
  );
};

const toast = () => document.querySelector('.reqore-notification') as HTMLElement;

/** Drags the toast sideways by `share` of its width, from its middle or from `from`. */
const swipeToast = async (
  share: number,
  options?: IDragPointerOptions & { from?: Element | null }
) => {
  const { from, ...drag } = options ?? {};
  const target = from ?? toast();
  const rect = target.getBoundingClientRect();

  await dragPointer(
    target,
    { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 },
    { dx: toast().getBoundingClientRect().width * share, dy: 0 },
    drag
  );
};

/** The toast is on screen and has not been moved by a drag (settled, or sprung back). */
const expectToastAtRest = async () => {
  await waitFor(() => {
    expect(toast()).toBeTruthy();
    expect(toast().style.transform).not.toContain('translate3d');
    expect(toast().classList.contains('reqore-notification-dragging')).toBe(false);
  });
};

const PHONE_VIEWPORT = {
  viewport: { defaultViewport: 'mobile1' },
  qlip: { viewport: { width: 380, height: 700 } },
};

export const SwipeToDismiss: Story = {
  parameters: {
    // The frame after the play is the page with the toast gone: nothing to review.
    qlip: { skip: true },
    docs: {
      description: {
        story:
          'A toast flicked away: a drag that starts on its close button does nothing, then a drag of its body by 40% of its width closes it through `onClose` — the page says so with a callout. On for every toast with an `onClose` unless `swipeToDismiss={false}`.',
      },
    },
  },
  render: () => <SwipeDemo />,
  play: async () => {
    await expectToastAtRest();
    await expect(toast().classList.contains('reqore-notification-swipeable')).toBe(true);

    await swipeToast(0.4, { from: toast().querySelector('.reqore-notification-close') });
    await sleep(300);
    await expectToastAtRest();

    await swipeToast(0.4);
    await _testsWaitForText('Dismissed by a swipe');
    await waitFor(() => expect(document.querySelector('.reqore-notification')).toBeNull());
  },
};

export const SwipeSpringsBack: Story = {
  parameters: {
    // The frame after the play is a toast at rest, which every other story captures.
    qlip: { skip: true },
    docs: {
      description: {
        story:
          'A toast pulled sideways by only 6% of its width, held still and let go: too short to count and not a flick, so it springs back and stays.',
      },
    },
  },
  render: () => <SwipeDemo />,
  play: async () => {
    await expectToastAtRest();
    await swipeToast(0.06, { settle: 80 });
    await expectToastAtRest();
    await expect(document.querySelector('.reqore-callout')).toBeNull();
  },
};

export const SwipeInProgress: Story = {
  parameters: {
    ...PHONE_VIEWPORT,
    // A toast held a third of the way off the screen reads as an empty page in a
    // still frame; what the swipe does is asserted in the play, not in a picture.
    qlip: { ...PHONE_VIEWPORT.qlip, skip: true },
    docs: {
      description: {
        story:
          'A toast on a phone caught mid-swipe: dragged 35% of its width to the right and still held, so it sits that far from where it started, carries `.reqore-notification-dragging`, and its fifteen-second timer line is paused. Asserted in the play; like the other swipe stories, not captured as a snapshot.',
      },
    },
  },
  render: () => <SwipeDemo duration={15000} />,
  play: async () => {
    await expectToastAtRest();
    await swipeToast(0.35, { release: false });
    await waitFor(() => {
      expect(toast().classList.contains('reqore-notification-dragging')).toBe(true);
      expect(toast().style.transform).toMatch(/^translate3d\(\d+(\.\d+)?px, 0px, 0px\)/);
      expect(toast().querySelector('.reqore-notification-progress')).toHaveAttribute('data-paused');
    });
  },
};

export const SwipeOff: Story = {
  parameters: {
    qlip: { skip: true },
    docs: {
      description: {
        story:
          'A toast with `swipeToDismiss={false}`: dragged by 40% of its width and let go, nothing happens — it stays, without the `.reqore-notification-swipeable` class, and only its close button closes it.',
      },
    },
  },
  render: () => <SwipeDemo swipeToDismiss={false} />,
  play: async () => {
    await expectToastAtRest();
    await expect(toast().classList.contains('reqore-notification-swipeable')).toBe(false);
    await swipeToast(0.4);
    await sleep(300);
    await expectToastAtRest();
    await expect(document.querySelector('.reqore-callout')).toBeNull();
  },
};

/** A small two-colour mark, standing in for a product's logo. */
const LOGO = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><defs><linearGradient id="g" x1="0" y1="1" x2="1" y2="0"><stop stop-color="#7650ED"/><stop offset="1" stop-color="#E5C5FF"/></linearGradient></defs><rect x="2" y="2" width="20" height="20" rx="6" fill="url(#g)"/><path d="M12 6l1.6 4.4L18 12l-4.4 1.6L12 18l-1.6-4.4L6 12l4.4-1.6z" fill="#fff"/></svg>'
)}`;

export const ImageIcon: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'A toast whose icon is an image (`iconProps={{ image }}`), a product logo in place of an icon name, in the long form and the compact pill, with and without an intent. The image sits in the same icon slot and tile as a named icon.',
      },
    },
  },
  render: () => (
    <Grid columns={2}>
      <Row label='no intent'>
        <ReqoreNotification
          {...STATIC}
          title='Your report is ready'
          content='Open it to see the numbers for this week.'
          icon='SparklingLine'
          iconProps={{ image: LOGO }}
        />
      </Row>
      <Row label='success · compact'>
        <ReqoreNotification
          {...STATIC}
          compact
          intent='success'
          title='Your report is ready'
          icon='SparklingLine'
          iconProps={{ image: LOGO }}
        />
      </Row>
    </Grid>
  ),
  play: async () => {
    await waitFor(() =>
      expect(document.querySelectorAll('.reqore-notification-icon img')).toHaveLength(2)
    );
    document
      .querySelectorAll('.reqore-notification-icon img')
      .forEach((img) => expect(img).toHaveAttribute('src', LOGO));
  },
};
